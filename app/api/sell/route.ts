import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { CATEGORIES, pickSpecs } from '@/lib/market';
import { rateLimit } from '@/lib/rate-limit';
import { money, oneOf, text } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  const limit = await rateLimit(`sell:${user.id}`, 10, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'محاولات كتير. جرّب بعد شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const title = text(body.title, 3, 80);
  const category = oneOf(body.category, CATEGORIES.map((c) => c.key));
  const condition = text(body.condition, 2, 30);
  const price = money(body.price, 1, 1_000_000);
  const area = text(body.area, 0, 40);
  const description = text(body.description, 0, 600);
  const specs = pickSpecs(body.specs);

  if (!title) return NextResponse.json({ error: 'اكتب اسم الجهاز' }, { status: 400 });
  if (!category) return NextResponse.json({ error: 'اختار نوع الجهاز' }, { status: 400 });
  if (!condition) return NextResponse.json({ error: 'اختار حالة الجهاز' }, { status: 400 });
  if (price === null) return NextResponse.json({ error: 'اكتب سعر صحيح' }, { status: 400 });

  const row = await one<{ id: string }>(
    `insert into listings (title, kind, "group", category, condition, price, area, seller, verified, featured,
                           image_url, description, specs, seller_user_id, status, stock, for_sale)
     values ($1,'device',$2,$2,$3,$4,$5,$6,false,false,null,$7,$8,$9,'pending',1,true) returning id`,
    [title, category, condition, price, area, user.name, description, JSON.stringify(specs), user.id],
  );
  if (!row) return NextResponse.json({ error: 'مش قادرين نسجل الجهاز' }, { status: 500 });
  return NextResponse.json({ ok: true, id: row.id });
}
