import Link from 'next/link';
import Footer from '@/components/Footer';
import StatusBadge from '@/components/StatusBadge';
import TopBar from '@/components/TopBar';
import { IconBox, IconStar, IconTruck } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { ORDER_STEPS } from '@/lib/demo';
import { STATUS_HINT, type OrderStatus } from '@/lib/domain';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'طلباتي — صلّحلي' };

type OrderRow = {
  id: string;
  code: string;
  device_type: string;
  fault: string;
  status: OrderStatus;
  quote: string | null;
  final_total: string | null;
  created_at: string;
  technician_name: string | null;
};

type PurchaseRow = {
  id: string;
  code: string;
  title: string;
  amount: string;
  status: string;
  created_at: string;
  store_name: string | null;
};

const stepIndex = (status: OrderStatus) => {
  if (status === 'new') return 0;
  if (['assigned', 'inspecting', 'quoted', 'approved'].includes(status)) return 1;
  if (status === 'repairing') return 2;
  return 3;
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const tab = sp.tab === 'past' ? 'past' : 'active';

  if (!user) {
    return (
      <>
        <TopBar user={null} />
        <main className="shell" style={{ paddingTop: 16, paddingBottom: 30 }}>
          <h1 className="h2" style={{ marginBottom: 12 }}>طلباتي</h1>
          <div className="card stack" style={{ gap: 10 }}>
            <b>محتاج تدخل الأول</b>
            <p className="small muted">الطلبات والمشتريات بتظهر جوه حسابك.</p>
            <Link className="btn btn--sm" href="/login?next=/orders" style={{ alignSelf: 'flex-start' }}>دخول</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const [orders, purchases] = await Promise.all([
    q<OrderRow>(
      `select o.id, o.code, o.device_type, o.fault, o.status, o.quote, o.final_total, o.created_at,
              t.name as technician_name
         from orders o left join technicians t on t.id = o.technician_id
        where o.customer_id = $1 order by o.created_at desc`,
      [user.id],
    ).catch(() => []),
    q<PurchaseRow>(
      `select p.id, p.code, p.title, p.amount, p.status, p.created_at, s.name as store_name
         from purchase_orders p left join stores s on s.id = p.store_id
        where p.buyer_id = $1 order by p.created_at desc`,
      [user.id],
    ).catch(() => []),
  ]);

  const openOrders = orders.filter((o) => !['delivered', 'canceled'].includes(o.status));
  const closedOrders = orders.filter((o) => ['delivered', 'canceled'].includes(o.status));

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 12 }}>طلباتي</h1>

        <div className="seg" style={{ marginBottom: 12 }}>
          <Link href="/orders?tab=active" aria-current={tab === 'active' ? 'page' : undefined}>الشغّالة ({openOrders.length})</Link>
          <Link href="/orders?tab=past" aria-current={tab === 'past' ? 'page' : undefined}>اللي خلصت ({closedOrders.length + purchases.length})</Link>
        </div>

        {tab === 'active' && (
          <div className="list">
            {openOrders.map((o) => {
              const idx = stepIndex(o.status);
              return (
                <div key={o.id} className="card stack" style={{ gap: 8 }}>
                  <div className="row between">
                    <span className="mono tiny dim">{o.code}</span>
                    <StatusBadge status={o.status} />
                  </div>
                  <b>{o.device_type} · {o.fault}</b>
                  <span className="tiny dim">{STATUS_HINT[o.status]}</span>
                  <div className="tl-h">
                    {ORDER_STEPS.map((s, i) => (
                      <div key={s} className={`tl-h-step${i < idx ? ' tl-h-step--done' : i === idx ? ' tl-h-step--now' : ''}`}>
                        <span className="tl-h-dot" />
                        <b>{s}</b>
                      </div>
                    ))}
                  </div>
                  <div className="row between wrap" style={{ gap: 8 }}>
                    <span className="tiny dim row" style={{ gap: 4 }}><IconTruck size={13} /> الفني: {o.technician_name ?? 'لسه بيتعين'}</span>
                    <span className="tiny dim">{when(o.created_at)}</span>
                  </div>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <Link className="btn btn--sm" href={`/dashboard/orders/${o.id}`}>افتح الطلب</Link>
                    <Link className="btn btn--sm btn--ghost" href={`/track?code=${o.code}`}>تتبع</Link>
                  </div>
                </div>
              );
            })}
            {openOrders.length === 0 && <div className="empty">مفيش طلب شغّال. ابدأ طلب صيانة من تبويب الصيانة.</div>}
          </div>
        )}

        {tab === 'past' && (
          <div className="list">
            {closedOrders.map((o) => (
              <div key={o.id} className="card stack" style={{ gap: 6 }}>
                <div className="row between">
                  <b className="small">{o.device_type} · {o.fault}</b>
                  <StatusBadge status={o.status} />
                </div>
                <span className="tiny dim">{o.code} · {when(o.created_at)} · {egp(o.final_total ?? o.quote ?? 0)}</span>
                <div className="row wrap" style={{ gap: 8 }}>
                  <Link className="btn btn--sm btn--ghost" href={`/inspection/${o.code}`}>شهادة الفحص</Link>
                  <Link className="btn btn--sm btn--ghost" href={`/rate/${o.code}`}><IconStar size={13} /> قيّم التجربة</Link>
                </div>
              </div>
            ))}
            {purchases.map((p) => (
              <Link key={p.id} href={`/purchase/${p.id}`} className="item item--link">
                <span className="mr-icon" style={{ width: 34, height: 34, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--violet-wash)', color: 'var(--violet)' }}>
                  <IconBox size={16} />
                </span>
                <span className="grow stack" style={{ gap: 2 }}>
                  <b className="small">{p.title}</b>
                  <span className="tiny dim">{p.store_name ?? 'متجر'} · {p.code} · {egp(p.amount)}</span>
                </span>
                <span className="badge badge--muted">دفع تجريبي</span>
              </Link>
            ))}
            {closedOrders.length + purchases.length === 0 && <div className="empty">مفيش طلبات خلصت لسه.</div>}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
