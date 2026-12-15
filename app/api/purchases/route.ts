import { NextResponse, type NextRequest } from 'next/server';
import { marketOpen } from '@/lib/admin';
import { apiUser } from '@/lib/auth';
import { one, pool } from '@/lib/db';
import { FEE_PCT, feeSplit, purchaseCode } from '@/lib/market';
import { rateLimit } from '@/lib/rate-limit';
import { oneOf } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });
  if (!(await marketOpen())) return NextResponse.json({ error: 'السوق مقفول دلوقتي من إدارة المنصة.' }, { status: 409 });

  const limit = await rateLimit(`buy:${user.id}`, 20, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'عمليات كتير في وقت قصير. جرّب بعد شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const listingId = String(body.listing_id ?? '');
  const method = oneOf(body.method, ['vodafone_cash', 'cash_on_delivery'] as const);
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) return NextResponse.json({ error: 'جهاز غير معروف' }, { status: 400 });
  if (!method) return NextResponse.json({ error: 'اختار طريقة الدفع' }, { status: 400 });

  const listing = await one<{ id: string; title: string; price: string; store_id: string | null; stock: number }>(
    "select id, title, price, store_id, stock from listings where id = $1 and status = 'active' and for_sale limit 1",
    [listingId],
  );
  if (!listing || !listing.store_id) return NextResponse.json({ error: 'الجهاز مش متاح للبيع دلوقتي' }, { status: 400 });

  const { gross, fee, net } = feeSplit(Number(listing.price), FEE_PCT);
  const client = await pool().connect();
  try {
    await client.query('begin');
    const po = await client.query<{ id: string }>(
      `insert into purchase_orders (code, buyer_id, store_id, listing_id, title, amount, fee_pct, fee, net, method, status, simulated)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'paid_demo',true) returning id`,
      [purchaseCode(), user.id, listing.store_id, listing.id, listing.title, gross, FEE_PCT, fee, net, method],
    );
    const purchaseId = po.rows[0].id;
    await client.query(
      `insert into wallet_entries (store_id, purchase_id, kind, gross, fee_pct, fee, net, note, simulated)
       values ($1,$2,'sale',$3,$4,$5,$6,'بيع من المنصة (تجريبي)',true)`,
      [listing.store_id, purchaseId, gross, FEE_PCT, fee, net],
    );
    await client.query(
      `insert into wallets (store_id, balance) values ($1, $2)
       on conflict (store_id) do update set balance = wallets.balance + $2, updated_at = now()`,
      [listing.store_id, net],
    );
    if (listing.stock <= 1) {
      await client.query("update listings set status = 'sold', stock = 0 where id = $1", [listing.id]);
    } else {
      await client.query('update listings set stock = stock - 1 where id = $1', [listing.id]);
    }
    await client.query('commit');
    return NextResponse.json({ ok: true, id: purchaseId });
  } catch {
    await client.query('rollback');
    return NextResponse.json({ error: 'مش قادرين نسجل العملية. جرّب تاني.' }, { status: 500 });
  } finally {
    client.release();
  }
}
