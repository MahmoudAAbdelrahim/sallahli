import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { CATEGORIES, pickSpecs } from '@/lib/market';
import { money, oneOf, text } from '@/lib/validate';

/** A store owner adds a listing to their own store. */
export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الصفحة دي لصاحب المتجر' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const store = await one<{ id: string; name: string }>('select id, name from stores where owner_id = $1 limit 1', [user.id]);
  if (!store) return NextResponse.json({ error: 'مفيش متجر مربوط بحسابك' }, { status: 400 });

  const title = text(body.title, 3, 80);
  const category = oneOf(body.category, CATEGORIES.map((c) => c.key));
  const condition = text(body.condition, 2, 30);
  const price = money(body.price, 1, 1_000_000);
  const description = text(body.description, 0, 600);
  const imageUrl = text(body.image_url, 0, 300);
  const specs = pickSpecs(body.specs);

  if (!title) return NextResponse.json({ error: 'اكتب اسم الجهاز' }, { status: 400 });
  if (!category) return NextResponse.json({ error: 'اختار النوع' }, { status: 400 });
  if (!condition) return NextResponse.json({ error: 'اختار الحالة' }, { status: 400 });
  if (price === null) return NextResponse.json({ error: 'اكتب سعر صحيح' }, { status: 400 });

  const row = await one<{ id: string }>(
    `insert into listings (title, kind, "group", category, condition, price, seller, verified, featured,
                           image_url, description, specs, store_id, status, stock, for_sale)
     values ($1,'device',$2,$2,$3,$4,$5,true,false,$6,$7,$8,$9,'active',1,true) returning id`,
    [title, category, condition, price, store.name, imageUrl, description, JSON.stringify(specs), store.id],
  );
  if (!row) return NextResponse.json({ error: 'مش قادرين نضيف الجهاز' }, { status: 500 });
  return NextResponse.json({ ok: true, id: row.id });
}
