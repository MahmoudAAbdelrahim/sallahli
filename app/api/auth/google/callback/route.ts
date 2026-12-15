import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { createSession, hashPassword } from '@/lib/auth';
import { one } from '@/lib/db';

type TokenResponse = { access_token?: string; error?: string };
type Profile = { sub?: string; email?: string; name?: string; email_verified?: boolean };

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const origin = process.env.APP_ORIGIN ?? req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const jar = await cookies();
  const expected = jar.get('slh_oauth_state')?.value;
  jar.delete('slh_oauth_state');

  if (!clientId || !clientSecret) return NextResponse.redirect(`${origin}/login?google=unconfigured`);
  if (!code || !state || !expected || state !== expected) {
    return NextResponse.redirect(`${origin}/login?google=state`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    const token = (await tokenRes.json()) as TokenResponse;
    if (!token.access_token) return NextResponse.redirect(`${origin}/login?google=failed`);

    const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { authorization: `Bearer ${token.access_token}` },
    });
    const profile = (await profileRes.json()) as Profile;
    if (!profile.sub || !profile.email) return NextResponse.redirect(`${origin}/login?google=failed`);

    const existing = await one<{ id: string }>('select id from users where google_sub = $1 or email = $2 limit 1', [
      profile.sub,
      profile.email,
    ]);
    let userId = existing?.id;
    if (!userId) {
      const created = await one<{ id: string }>(
        `insert into users (name, phone, password_hash, role, email, google_sub)
         values ($1, null, $2, 'customer', $3, $4) returning id`,
        [profile.name ?? profile.email.split('@')[0], await hashPassword(randomBytes(24).toString('hex')), profile.email, profile.sub],
      );
      userId = created?.id;
    }
    if (!userId) return NextResponse.redirect(`${origin}/login?google=failed`);

    // Signing in never changes a role. Platform admin is provisioned by hand on a
    // single verified account, and this route cannot grant or link it: fail closed.
    const row = await one<{ role: string }>('select role from users where id = $1 limit 1', [userId]);

    await createSession(userId, { ua: req.headers.get('user-agent') ?? undefined });
    return NextResponse.redirect(`${origin}${row?.role === 'admin' ? '/admin' : '/dashboard'}`);
  } catch {
    return NextResponse.redirect(`${origin}/login?google=failed`);
  }
}
