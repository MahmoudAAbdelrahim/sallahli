import { NextResponse, type NextRequest } from 'next/server';
import { createSession, hashPassword, homeFor, type Role } from '@/lib/auth';
import { storeSignupOpen } from '@/lib/admin';
import { one, q } from '@/lib/db';
import { slugify } from '@/lib/market';
import { rateLimit } from '@/lib/rate-limit';
import { cleanPhone, safeNext, text } from '@/lib/validate';

async function uniqueSlug(base: string): Promise<string> {
  const root = slugify(base).slice(0, 40) || 'store';
  for (let i = 0; i < 6; i += 1) {
    const candidate = i === 0 ? root : `${root}-${Math.random().toString(36).slice(2, 6)}`;
    const taken = await one('select 1 from stores where slug = $1 limit 1', [candidate]);
    if (!taken) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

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
  const role: Role = body.role === 'workshop' ? 'workshop' : 'customer';
  const next = safeNext(body.next);

  // A shop owner self-registers a store of their own. They never get platform
  // admin rights: the store dashboard is scoped to the store they own.
  const storeName = role === 'workshop' ? text(body.store_name, 3, 60) : null;
  const storeArea = role === 'workshop' ? text(body.store_area, 0, 40) : null;
  const rawStorePhone = role === 'workshop' ? String(body.store_phone ?? '').trim() : '';
  const storePhone = rawStorePhone ? cleanPhone(rawStorePhone) : null;
  // Hours are free-form and belong to the store, not to the platform.
  const storeHours = role === 'workshop' ? text(body.store_hours, 0, 400) : null;

  if (!name) return NextResponse.json({ error: 'اكتب اسم صحيح' }, { status: 400 });
  if (!phone) return NextResponse.json({ error: 'رقم موبايل مصري من 11 رقم يبدأ بـ 01' }, { status: 400 });
  if (password.length < 8 || password.length > 100) {
    return NextResponse.json({ error: 'كلمة السر 8 حروف على الأقل' }, { status: 400 });
  }
  if (role === 'workshop' && !(await storeSignupOpen())) {
    return NextResponse.json({ error: 'تسجيل المحلات مقفول دلوقتي من إدارة المنصة. جرّب بعدين أو كلّم الدعم.' }, { status: 403 });
  }
  if (role === 'workshop' && !storeName) {
    return NextResponse.json({ error: 'اكتب اسم المحل' }, { status: 400 });
  }
  if (rawStorePhone && !storePhone) {
    return NextResponse.json({ error: 'رقم المحل مش صح، سِيبه فاضي أو اكتب 11 رقم' }, { status: 400 });
  }

  const exists = await one('select id from users where phone = $1 limit 1', [phone]);
  if (exists) return NextResponse.json({ error: 'الرقم ده مسجّل قبل كده، جرّب تدخل.' }, { status: 409 });

  const passwordHash = await hashPassword(password);
  const user = await one<{ id: string; role: Role }>(
    'insert into users (name, phone, password_hash, role) values ($1, $2, $3, $4) returning id, role',
    [name, phone, passwordHash, role],
  );
  if (!user) return NextResponse.json({ error: 'مش قادرين نعمل الحساب' }, { status: 500 });

  if (role === 'workshop' && storeName) {
    try {
      const slug = await uniqueSlug(storeName);
      const store = await one<{ id: string }>(
        `insert into stores (owner_id, name, slug, area, phone, hours, demo, verified)
         values ($1, $2, $3, $4, $5, $6, false, false) returning id`,
        [user.id, storeName, slug, storeArea, storePhone, storeHours],
      );
      if (store) {
        await q('insert into wallets (store_id) values ($1) on conflict (store_id) do nothing', [store.id]);
        await q('insert into audit_log (actor_id, action, entity, entity_id) values ($1,$2,$3,$4)', [
          user.id,
          'store_self_register',
          'stores',
          store.id,
        ]);
      }
    } catch {
      // Do not leave a half-made shop-owner account behind.
      await q('delete from users where id = $1', [user.id]);
      return NextResponse.json({ error: 'مش قادرين نفتح المحل. جرّب تاني.' }, { status: 500 });
    }
  }

  await createSession(user.id, { ip, ua: req.headers.get('user-agent') ?? undefined });
  return NextResponse.json({ ok: true, redirect: next ?? homeFor(user.role) });
}
