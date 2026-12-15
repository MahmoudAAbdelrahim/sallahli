import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp, when } from '@/lib/format';
import { MONEY_DEMO_NOTE } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'عمليات السوق — صلّحلي' };

type Row = {
  id: string;
  code: string;
  title: string;
  amount: string;
  fee_pct: string;
  fee: string;
  net: string;
  status: string;
  created_at: string;
  store_name: string;
  buyer_name: string | null;
};

export default async function PurchasesPage() {
  const user = await requireUser();
  const isStore = user.role === 'workshop';
  const store = isStore
    ? await one<{ id: string }>('select id from stores where owner_id = $1 limit 1', [user.id])
    : null;

  const rows = isStore && store
    ? await q<Row>(
        `select p.id, p.code, p.title, p.amount, p.fee_pct, p.fee, p.net, p.status, p.created_at,
                s.name as store_name, u.name as buyer_name
           from purchase_orders p join stores s on s.id = p.store_id left join users u on u.id = p.buyer_id
          where p.store_id = $1 order by p.created_at desc limit 50`,
        [store.id],
      )
    : await q<Row>(
        `select p.id, p.code, p.title, p.amount, p.fee_pct, p.fee, p.net, p.status, p.created_at,
                s.name as store_name, u.name as buyer_name
           from purchase_orders p join stores s on s.id = p.store_id left join users u on u.id = p.buyer_id
          where p.buyer_id = $1 order by p.created_at desc limit 50`,
        [user.id],
      );

  return (
    <div className="stack" style={{ gap: 14, paddingTop: 16, paddingBottom: 20 }}>
      <div className="stack" style={{ gap: 2 }}>
        <h1 className="h2">{isStore ? 'مبيعات المتجر' : 'مشترياتي'}</h1>
        <span className="small dim">{isStore ? 'كل عملية والنسبة والصافي جنبها' : 'كل جهاز اشتريته من المتاجر'}</span>
      </div>
      <div className="note small">{MONEY_DEMO_NOTE}</div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll-x">
          <table className="table">
            <thead>
              <tr>
                <th>الجهاز</th>
                <th>{isStore ? 'العميل' : 'المتجر'}</th>
                <th>المبلغ</th>
                <th>النسبة</th>
                <th>{isStore ? 'الصافي' : 'رسوم المنصة'}</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}</td>
                  <td>{isStore ? r.buyer_name ?? '—' : r.store_name}</td>
                  <td className="num">{egp(r.amount)}</td>
                  <td className="num">{Number(r.fee_pct)}%</td>
                  <td className="num"><b>{egp(isStore ? r.net : r.fee)}</b></td>
                  <td className="tiny dim">{when(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty">
            {isStore ? 'مفيش مبيعات لسه.' : 'لسه مفيش مشتريات.'}{' '}
            <Link className="link" href="/market">اتفرج على السوق</Link>
          </div>
        )}
      </div>
    </div>
  );
}
