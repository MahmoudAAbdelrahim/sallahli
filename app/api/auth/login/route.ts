import { NextResponse, type NextRequest } from 'next/server';
import { createSession, homeFor, verifyPassword } from '@/lib/auth';
import { one } from '@/lib/db';
import { clearAttempts, rateLimit } from '@/lib/rate-limit';
import { cleanPhone, safeNext } from '@/lib/validate';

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

  const user = await one<{ id: string; password_hash: string; role: 'customer' | 'workshop' | 'admin'; suspended: boolean }>(
    'select id, password_hash, role, suspended from users where phone = $1 limit 1',
    [phone],
  );

  // Same generic message whether the phone or the password was wrong.
  const ok = user ? await verifyPassword(password, user.password_hash) : false;
  if (!user || !ok) {
    return NextResponse.json({ error: 'رقم الموبايل أو كلمة السر مش صح' }, { status: 401 });
  }

  // Platform admin never signs in with a password: a shared or leaked password must
  // not be able to reach the admin area. Admin access goes through Google with an
  // allowlisted address (ADMIN_EMAILS), or an explicit server flag for local work.
  if (user.role === 'admin' && process.env.ALLOW_ADMIN_PASSWORD_LOGIN !== '1') {
    return NextResponse.json({ error: 'دخول الإدارة مش متاح بكلمة سر. استخدم حساب جوجل المسجل للإدارة.' }, { status: 403 });
  }

  if (user.suspended) {
    return NextResponse.json({ error: 'الحساب ده موقوف من إدارة المنصة. كلّم الدعم.' }, { status: 403 });
  }

  await clearAttempts(`login:${ip}:${phone}`);
  await createSession(user.id, { ip, ua: req.headers.get('user-agent') ?? undefined });
  const next = safeNext(body.next);
  return NextResponse.json({ ok: true, redirect: next ?? homeFor(user.role) });
}
