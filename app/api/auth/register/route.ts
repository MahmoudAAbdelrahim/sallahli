import { NextResponse, type NextRequest } from 'next/server';
import { createSession, hashPassword, homeFor } from '@/lib/auth';
import { one } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { cleanPhone, text } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const limit = await rateLimit(`register:${ip}`, 8, 3600);
  if (!limit.ok) {
    return NextResponse.json({ error: 'محاولات كتير من نفس الجهاز. استنى شوية.' }, { status: 429 });
  }

  const name = text(body.name, 3, 80);
  const phone = cleanPhone(body.phone);
  const password = typeof body.password === 'string' ? body.password : '';
  // One shop, one admin account: customers are the only accounts that self-register.

  if (!name) return NextResponse.json({ error: 'اكتب اسم صحيح' }, { status: 400 });
  if (!phone) return NextResponse.json({ error: 'رقم موبايل مصري من 11 رقم يبدأ بـ 01' }, { status: 400 });
  if (password.length < 8 || password.length > 100) {
    return NextResponse.json({ error: 'كلمة السر 8 حروف على الأقل' }, { status: 400 });
  }
  if (body.role === 'workshop') {
    return NextResponse.json({ error: 'حساب الإدارة بيتعمل من داخل المحل بس' }, { status: 403 });
  }

  const exists = await one('select id from users where phone = $1 limit 1', [phone]);
  if (exists) return NextResponse.json({ error: 'الرقم ده مسجّل قبل كده، جرّب تدخل.' }, { status: 409 });

  const passwordHash = await hashPassword(password);
  const user = await one<{ id: string; role: 'customer' | 'workshop' }>(
    "insert into users (name, phone, password_hash, role) values ($1, $2, $3, 'customer') returning id, role",
    [name, phone, passwordHash],
  );
  if (!user) return NextResponse.json({ error: 'مش قادرين نعمل الحساب' }, { status: 500 });

  await createSession(user.id, { ip, ua: req.headers.get('user-agent') ?? undefined });
  return NextResponse.json({ ok: true, redirect: homeFor(user.role) });
}
