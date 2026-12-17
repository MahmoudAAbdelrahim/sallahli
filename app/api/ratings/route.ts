import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { int, text } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const code = text(body.code, 4, 20);
  const courier = int(body.courier_stars, 1, 5);
  const merchant = int(body.merchant_stars, 0, 5);
  const comment = text(body.body, 0, 500);
  const tags = Array.isArray(body.tags) ? body.tags.slice(0, 6).map((t) => String(t).slice(0, 40)) : [];
  if (!code) return NextResponse.json({ error: 'طلب غير معروف' }, { status: 400 });
  if (courier === null) return NextResponse.json({ error: 'اختار تقييم المندوب' }, { status: 400 });

  const order = await one<{ id: string }>('select id from orders where code = $1 and customer_id = $2 limit 1', [
    code,
    user.id,
  ]);
  if (!order) return NextResponse.json({ error: 'الطلب ده مش بتاعك' }, { status: 403 });

  const existing = await one<{ n: string }>('select count(*)::text as n from order_ratings where order_id = $1 and user_id = $2', [
    order.id,
    user.id,
  ]);
  if (Number(existing?.n ?? 0) > 0) return NextResponse.json({ error: 'قيّمت الطلب ده قبل كده' }, { status: 400 });

  await one(
    `insert into order_ratings (order_id, user_id, courier_stars, merchant_stars, tags, body)
     values ($1,$2,$3,$4,$5,$6) returning id`,
    [order.id, user.id, courier, merchant && merchant > 0 ? merchant : null, tags, comment],
  );
  return NextResponse.json({ ok: true });
}
