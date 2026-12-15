import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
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

  const purchaseId = String(body.purchase_id ?? '');
  const rating = int(body.rating, 1, 5);
  const comment = text(body.body, 0, 400);
  if (!/^[0-9a-f-]{36}$/i.test(purchaseId)) return NextResponse.json({ error: 'عملية غير معروفة' }, { status: 400 });
  if (rating === null) return NextResponse.json({ error: 'اختار تقييم من 1 لـ 5' }, { status: 400 });

  const purchase = await one<{ id: string; store_id: string }>(
    'select id, store_id from purchase_orders where id = $1 and buyer_id = $2 limit 1',
    [purchaseId, user.id],
  );
  if (!purchase) return NextResponse.json({ error: 'العملية دي مش بتاعتك' }, { status: 403 });

  const existing = await one<{ n: string }>('select count(*)::text as n from store_reviews where purchase_id = $1', [purchaseId]);
  if (Number(existing?.n ?? '0') > 0) return NextResponse.json({ error: 'قيّمت العملية دي قبل كده' }, { status: 400 });

  await q(
    'insert into store_reviews (store_id, purchase_id, customer_id, rating, body) values ($1,$2,$3,$4,$5)',
    [purchase.store_id, purchase.id, user.id, rating, comment],
  );
  return NextResponse.json({ ok: true });
}
