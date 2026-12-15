import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, pool } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الصفحة دي لصاحب المتجر' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }
  const planId = String(body.plan_id ?? '');
  const store = await one<{ id: string }>('select id from stores where owner_id = $1 limit 1', [user.id]);
  if (!store) return NextResponse.json({ error: 'مفيش متجر مربوط بحسابك' }, { status: 400 });

  const plan = await one<{ id: string; name: string; price: string; days: number }>(
    'select id, name, price, days from ad_plans where id = $1 limit 1',
    [planId],
  );
  if (!plan) return NextResponse.json({ error: 'الخطة مش موجودة' }, { status: 400 });
  const price = Number(plan.price);

  const client = await pool().connect();
  try {
    await client.query('begin');
    const wallet = await client.query<{ balance: string }>('select balance from wallets where store_id = $1 for update', [store.id]);
    const balance = Number(wallet.rows[0]?.balance ?? 0);
    if (balance < price) {
      await client.query('rollback');
      return NextResponse.json({ error: 'رصيد المحفظة مش كافي للاشتراك' }, { status: 400 });
    }
    await client.query(
      `insert into ad_subscriptions (store_id, plan_id, status, started_at, ends_at, simulated)
       values ($1,$2,'active', now(), now() + ($3 || ' days')::interval, true)`,
      [store.id, plan.id, String(plan.days)],
    );
    await client.query(
      `insert into wallet_entries (store_id, kind, gross, fee_pct, fee, net, note, simulated)
       values ($1,'ad_subscription',$2,0,0,$3,$4,true)`,
      [store.id, price, -price, `اشتراك إعلاني: ${plan.name}`],
    );
    await client.query('update wallets set balance = balance - $2, updated_at = now() where store_id = $1', [store.id, price]);
    await client.query('commit');
    return NextResponse.json({ ok: true });
  } catch {
    await client.query('rollback');
    return NextResponse.json({ error: 'مش قادرين نفعّل الاشتراك' }, { status: 500 });
  } finally {
    client.release();
  }
}
