import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, pool } from '@/lib/db';
import { WITHDRAW_DAILY_CAP, withdrawalCode } from '@/lib/market';
import { money } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الصفحة دي لصاحب المتجر' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const amount = money(body.amount, 1, WITHDRAW_DAILY_CAP);
  if (amount === null) {
    return NextResponse.json({ error: `أقل مبلغ للسحب 1 ج.م وأقصى مبلغ ${WITHDRAW_DAILY_CAP} ج.م في اليوم` }, { status: 400 });
  }

  const store = await one<{ id: string }>('select id from stores where owner_id = $1 limit 1', [user.id]);
  if (!store) return NextResponse.json({ error: 'مفيش متجر مربوط بحسابك' }, { status: 400 });

  const client = await pool().connect();
  try {
    await client.query('begin');
    const wallet = await client.query<{ balance: string }>('select balance from wallets where store_id = $1 for update', [store.id]);
    const balance = Number(wallet.rows[0]?.balance ?? 0);
    if (balance < amount) {
      await client.query('rollback');
      return NextResponse.json({ error: 'الرصيد المتاح أقل من المبلغ المطلوب' }, { status: 400 });
    }
    const today = await client.query<{ total: string }>(
      `select coalesce(sum(amount), 0)::text as total from withdrawals
        where store_id = $1 and status <> 'canceled' and created_at >= date_trunc('day', now())`,
      [store.id],
    );
    const usedToday = Number(today.rows[0]?.total ?? 0);
    if (usedToday + amount > WITHDRAW_DAILY_CAP) {
      await client.query('rollback');
      return NextResponse.json(
        { error: `سقف السحب اليومي ${WITHDRAW_DAILY_CAP} ج.م. استخدمت ${usedToday} ج.م النهاردة` },
        { status: 400 },
      );
    }
    const code = withdrawalCode();
    const w = await client.query<{ id: string }>(
      `insert into withdrawals (store_id, amount, method, status, code, simulated)
       values ($1,$2,'cash_courier','code_sent',$3,true) returning id`,
      [store.id, amount, code],
    );
    await client.query(
      `insert into wallet_entries (store_id, kind, gross, fee_pct, fee, net, note, simulated)
       values ($1,'withdrawal',$2,0,0,$3,'سحب تجريبي — كاش مع مندوب',true)`,
      [store.id, amount, -amount],
    );
    await client.query('update wallets set balance = balance - $2, updated_at = now() where store_id = $1', [store.id, amount]);
    await client.query('commit');
    return NextResponse.json({ ok: true, id: w.rows[0].id, code });
  } catch {
    await client.query('rollback');
    return NextResponse.json({ error: 'مش قادرين نسجل طلب السحب' }, { status: 500 });
  } finally {
    client.release();
  }
}
