import Link from 'next/link';
import { redirect } from 'next/navigation';
import StatusBadge from '@/components/StatusBadge';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { STATUS_HINT, progressPercent, type OrderStatus } from '@/lib/domain';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حسابي — صلّحلي' };

type Row = {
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

export default async function CustomerDashboard() {
  const user = await requireUser();
  if (user.role === 'workshop') redirect('/dashboard/workshop');

  const orders = await q<Row>(
    `select o.id, o.code, o.device_type, o.fault, o.status, o.quote, o.final_total, o.created_at,
            t.name as technician_name
       from orders o left join technicians t on t.id = o.technician_id
      where o.customer_id = $1
      order by o.created_at desc`,
    [user.id],
  );

  const active = orders.filter((o) => !['delivered', 'canceled'].includes(o.status));
  const done = orders.filter((o) => o.status === 'delivered');
  const spent = done.reduce((sum, o) => sum + Number(o.final_total ?? o.quote ?? 0), 0);
  const hero = active[0];

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">حسابي</span>
        <h1 className="h2">أهلًا {user.name.split(' ')[0]}</h1>
        <p className="small dim">تابع طلباتك، كلّم الفني، واعرف كل خطوة أول بأول.</p>
      </div>

      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="stat"><b className="num">{active.length}</b><span>طلب شغّال</span></div>
        <div className="stat"><b className="num">{done.length}</b><span>إصلاح اتسلّم</span></div>
        <div className="stat"><b className="num">{egp(spent)}</b><span>إجمالي المدفوع</span></div>
      </div>

      {hero ? (
        <div className="card stack" style={{ gap: 12, marginBottom: 14 }}>
          <div className="row between">
            <div className="stack" style={{ gap: 2 }}>
              <span className="small dim mono">{hero.code}</span>
              <b>{hero.device_type} · {hero.fault}</b>
            </div>
            <StatusBadge status={hero.status} />
          </div>
          <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 999 }}>
            <div style={{ height: 8, width: `${progressPercent(hero.status)}%`, background: 'var(--violet)', borderRadius: 999 }} />
          </div>
          <p className="small muted">{STATUS_HINT[hero.status]}</p>
          <div className="row between wrap" style={{ gap: 8 }}>
            <span className="small dim">الفني: {hero.technician_name ?? 'لسه بيتعين'}</span>
            <Link className="btn btn--sm" href={`/dashboard/orders/${hero.id}`}>افتح الطلب والشات</Link>
          </div>
        </div>
      ) : (
        <div className="card stack" style={{ gap: 10, marginBottom: 14 }}>
          <b>مفيش طلب شغّال دلوقتي</b>
          <p className="small muted">لو جهازك فيه حاجة، ابدأ طلب صيانة وهنستلمه من البيت.</p>
          <Link className="btn" href="/repair" style={{ alignSelf: 'flex-start' }}>اطلب صيانة</Link>
        </div>
      )}

      <div className="card stack" style={{ gap: 10 }}>
        <div className="row between">
          <span className="card-title">كل طلباتي</span>
          <Link className="link small" href="/dashboard/orders">الكل</Link>
        </div>
        <div className="list">
          {orders.slice(0, 4).map((o) => (
            <Link key={o.id} href={`/dashboard/orders/${o.id}`} className="item item--link">
              <div className="grow">
                <b className="small">{o.device_type} · {o.fault}</b>
                <div className="tiny dim">{o.code} · {when(o.created_at)}</div>
              </div>
              <StatusBadge status={o.status} />
            </Link>
          ))}
          {orders.length === 0 && <div className="empty">لسه مفيش طلبات.</div>}
        </div>
      </div>
    </>
  );
}
