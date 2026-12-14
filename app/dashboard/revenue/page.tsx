import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp, num } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الإيرادات — الورشة' };

type MonthRow = { month: string; orders: string; revenue: string };
type TechRow = { name: string; jobs: string; revenue: string };
type DevRow = { device_type: string; jobs: string; revenue: string };

export default async function RevenuePage() {
  const user = await requireUser('workshop');

  const [months, techs, devices, totals] = await Promise.all([
    q<MonthRow>(
      `select to_char(date_trunc('month', coalesce(delivered_at, created_at)), 'YYYY-MM') as month,
              count(*)::text as orders,
              coalesce(sum(coalesce(final_total, quote, 0)), 0)::text as revenue
         from orders
        where workshop_id = $1 and status = 'delivered'
        group by 1 order by 1 desc limit 6`,
      [user.workshop_id],
    ),
    q<TechRow>(
      `select coalesce(t.name, 'بدون تعيين') as name,
              count(o.id)::text as jobs,
              coalesce(sum(coalesce(o.final_total, o.quote, 0)), 0)::text as revenue
         from orders o left join technicians t on t.id = o.technician_id
        where o.workshop_id = $1 and o.status = 'delivered'
        group by 1 order by 3 desc limit 8`,
      [user.workshop_id],
    ),
    q<DevRow>(
      `select device_type, count(*)::text as jobs, coalesce(sum(coalesce(final_total, quote, 0)),0)::text as revenue
         from orders where workshop_id = $1 and status = 'delivered'
        group by 1 order by 3 desc`,
      [user.workshop_id],
    ),
    q<{ total: string; month: string; avg: string; count: string }>(
      `select coalesce(sum(coalesce(final_total, quote, 0)),0)::text as total,
              coalesce(sum(case when delivered_at >= date_trunc('month', now()) then coalesce(final_total, quote, 0) else 0 end),0)::text as month,
              coalesce(avg(coalesce(final_total, quote, 0)),0)::text as avg,
              count(*)::text as count
         from orders where workshop_id = $1 and status = 'delivered'`,
      [user.workshop_id],
    ),
  ]);

  const t = totals[0] ?? { total: '0', month: '0', avg: '0', count: '0' };
  const maxMonth = Math.max(1, ...months.map((m) => Number(m.revenue)));

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الإدارة</span>
        <h1 className="h2">الإيرادات</h1>
        <p className="small dim">الأرقام من الطلبات اللي اتسلّمت فعلًا، مش تقديرات.</p>
      </div>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="stat"><b className="num">{egp(t.total)}</b><span>إجمالي الإيراد</span></div>
        <div className="stat"><b className="num">{egp(t.month)}</b><span>الشهر الحالي</span></div>
        <div className="stat"><b className="num">{egp(t.avg)}</b><span>متوسط الطلب</span></div>
        <div className="stat"><b className="num">{t.count}</b><span>طلب مسلّم</span></div>
      </div>

      <div className="dash-grid dash-grid--2">
        <div className="card stack" style={{ gap: 12 }}>
          <span className="card-title">آخر 6 شهور</span>
          {months.length === 0 && <div className="empty">لسه مفيش طلبات مسلّمة.</div>}
          {months.map((m) => (
            <div key={m.month} className="stack" style={{ gap: 4 }}>
              <div className="row between small">
                <span className="dim">{m.month}</span>
                <b className="num">{egp(m.revenue)} · {m.orders} طلب</b>
              </div>
              <div style={{ height: 10, background: 'var(--bg-soft)', borderRadius: 999 }}>
                <div style={{ height: 10, width: `${Math.max(4, (Number(m.revenue) / maxMonth) * 100)}%`, background: 'var(--violet)', borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="stack" style={{ gap: 14 }}>
          <div className="card stack" style={{ gap: 8 }}>
            <span className="card-title">حسب الفني</span>
            {techs.map((x) => (
              <div key={x.name} className="kv"><span>{x.name} · {x.jobs}</span><b className="num">{egp(x.revenue)}</b></div>
            ))}
            {techs.length === 0 && <p className="small dim">مفيش بيانات.</p>}
          </div>
          <div className="card stack" style={{ gap: 8 }}>
            <span className="card-title">حسب نوع الجهاز</span>
            {devices.map((x) => (
              <div key={x.device_type} className="kv"><span>{x.device_type} · {num(x.jobs)}</span><b className="num">{egp(x.revenue)}</b></div>
            ))}
            {devices.length === 0 && <p className="small dim">مفيش بيانات.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
