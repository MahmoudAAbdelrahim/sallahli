import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp, when } from '@/lib/format';
import { MONEY_DEMO_NOTE, WITHDRAW_DAILY_CAP } from '@/lib/market';
import WalletTools from '@/components/WalletTools';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المحفظة — صلّحلي' };

type Entry = {
  id: string;
  kind: string;
  gross: string;
  fee_pct: string;
  fee: string;
  net: string;
  note: string | null;
  created_at: string;
  simulated: boolean;
};

const KIND_LABEL: Record<string, string> = {
  sale: 'بيع',
  withdrawal: 'سحب',
  ad_subscription: 'اشتراك إعلاني',
  refund: 'استرجاع',
};

const PERIODS = [
  { key: 'today', label: 'اليوم' },
  { key: 'week', label: 'الأسبوع' },
  { key: 'month', label: 'الشهر' },
  { key: 'all', label: 'كل العمليات' },
];

export default async function WalletPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const user = await requireUser('workshop');
  const sp = await searchParams;
  const period = PERIODS.some((p) => p.key === sp.period) ? sp.period! : 'month';
  const since =
    period === 'today'
      ? 'current_date'
      : period === 'week'
        ? "date_trunc('week', now())"
        : period === 'month'
          ? "date_trunc('month', now())"
          : null;
  const store = await one<{ id: string; name: string; slug: string }>(
    'select id, name, slug from stores where owner_id = $1 limit 1',
    [user.id],
  );

  if (!store) {
    return (
      <div className="stack" style={{ gap: 12, paddingTop: 16 }}>
        <h1 className="h2">المحفظة</h1>
        <div className="empty">مفيش متجر مربوط بحسابك، فمفيش محفظة لسه.</div>
      </div>
    );
  }

  const [wallet, entries, withdrawals, used] = await Promise.all([
    one<{ balance: string }>('select balance from wallets where store_id = $1', [store.id]),
    q<Entry>(
      `select id, kind, gross, fee_pct, fee, net, note, created_at, simulated
         from wallet_entries
        where store_id = $1 ${since ? `and created_at >= ${since}` : ''}
        order by id desc limit 40`,
      [store.id],
    ),
    q<{ id: string; amount: string; status: string; created_at: string; code: string | null }>(
      'select id, amount, status, created_at, code from withdrawals where store_id = $1 order by created_at desc limit 10',
      [store.id],
    ),
    one<{ total: string }>(
      `select coalesce(sum(amount),0)::text as total from withdrawals
        where store_id = $1 and status <> 'canceled' and created_at >= date_trunc('day', now())`,
      [store.id],
    ),
  ]);

  const balance = Number(wallet?.balance ?? 0);
  const usedToday = Number(used?.total ?? 0);
  const sales = entries.filter((e) => e.kind === 'sale');
  const totalFees = sales.reduce((sum, e) => sum + Number(e.fee), 0);

  return (
    <div className="stack" style={{ gap: 14, paddingTop: 16, paddingBottom: 20 }}>
      <div className="row between wrap" style={{ gap: 8 }}>
        <div className="stack" style={{ gap: 2 }}>
          <h1 className="h2">محفظة المتجر</h1>
          <span className="small dim">{store.name}</span>
        </div>
        <Link className="link small" href={`/stores/${store.slug}`}>صفحة المتجر</Link>
      </div>

      <div className="seg" style={{ marginBottom: 12 }}>
        {PERIODS.map((p) => (
          <Link key={p.key} href={`/dashboard/wallet?period=${p.key}`} aria-current={period === p.key ? 'page' : undefined}>
            {p.label}
          </Link>
        ))}
      </div>

      <div className="grid g3">
        <div className="stat"><b className="num">{egp(balance)}</b><span>الرصيد المتاح</span></div>
        <div className="stat"><b className="num">{egp(totalFees)}</b><span>إجمالي نسبة المنصة</span></div>
        <div className="stat"><b className="num">{sales.length}</b><span>عمليات بيع</span></div>
      </div>

      <div className="note small">{MONEY_DEMO_NOTE}</div>

      <div className="grid g2 grid-stack-sm">
        <WalletTools balance={balance} cap={WITHDRAW_DAILY_CAP} usedToday={usedToday} />
        <div className="card stack" style={{ gap: 8 }}>
          <b className="small">طلبات السحب</b>
          {withdrawals.length === 0 && <span className="tiny dim">مفيش طلبات سحب لسه.</span>}
          {withdrawals.map((w) => (
            <div key={w.id} className="w-item">
              <div className="w-top">
                <span className="num small">{egp(w.amount)}</span>
                <span className={`badge ${w.status === 'completed' ? 'badge--ok' : 'badge--warn'}`}>
                  {w.status === 'completed' ? 'اتسلّم' : 'بانتظار الكود'}
                </span>
              </div>
              <span className="tiny dim w-time">{when(w.created_at)}</span>
            </div>
          ))}
        </div>
      </div>

      <section>
        <div className="sect-head">
          <h2 className="h3">كل حركة في المحفظة</h2>
        </div>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="scroll-x">
            <table className="table">
              <thead>
                <tr>
                  <th>النوع</th>
                  <th>المبلغ</th>
                  <th>النسبة</th>
                  <th>الخصم</th>
                  <th>الصافي</th>
                  <th>التاريخ</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td>{KIND_LABEL[e.kind] ?? e.kind}</td>
                    <td className="num">{egp(e.gross)}</td>
                    <td className="num">{Number(e.fee_pct) ? `${Number(e.fee_pct)}%` : '—'}</td>
                    <td className="num">{Number(e.fee) ? egp(e.fee) : '—'}</td>
                    <td className="num"><b>{egp(e.net)}</b></td>
                    <td className="tiny dim">{when(e.created_at)}</td>
                    <td>
                      <span className={`badge ${e.simulated ? 'badge--muted' : 'badge--ok'}`}>
                        {e.simulated ? 'تجريبي' : 'مؤكد'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {entries.length === 0 && <div className="empty">مفيش حركات لسه. أول عملية بيع هتظهر هنا بالنسبة والصافي.</div>}
        </div>
      </section>
    </div>
  );
}
