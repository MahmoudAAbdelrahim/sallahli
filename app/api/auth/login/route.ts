import { NextResponse, type NextRequest } from 'next/server';
import { createSession, homeFor, verifyPassword } from '@/lib/auth';
import { one } from '@/lib/db';
import { clearAttempts, rateLimit } from '@/lib/rate-limit';
import { cleanPhone } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const phone = cleanPhone(body.phone);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!phone || password.length < 8) {
    return NextResponse.json({ error: 'رقم الموبايل أو كلمة السر مش صح' }, { status: 400 });
  }

  const limit = await rateLimit(`login:${ip}:${phone}`, 10, 600);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'محاولات كتير. استنى 10 دقايق وجرّب تاني.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfterSeconds) } },
    );
  }

  const user = await one<{ id: string; password_hash: string; role: 'customer' | 'workshop' }>(
    'select id, password_hash, role from users where phone = $1 limit 1',
    [phone],
  );

  // Same generic message whether the phone or the password was wrong.
  const ok = user ? await verifyPassword(password, user.password_hash) : false;
  if (!user || !ok) {
    return NextResponse.json({ error: 'رقم الموبايل أو كلمة السر مش صح' }, { status: 401 });
  }

  await clearAttempts(`login:${ip}:${phone}`);
  await createSession(user.id, { ip, ua: req.headers.get('user-agent') ?? undefined });
  return NextResponse.json({ ok: true, redirect: homeFor(user.role) });
}
