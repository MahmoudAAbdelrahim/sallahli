import Link from 'next/link';
import SalesChart from '@/components/SalesChart';
import { ADMIN_NOTE, marketOpen, storeSignupOpen } from '@/lib/admin';
import { one, q } from '@/lib/db';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إدارة المنصة — صلّحلي' };

const TABS = [
  { key: 'orders', label: 'أوردرات' },
  { key: 'stores', label: 'تجار' },
  { key: 'reports', label: 'بلاغات' },
];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'orders';

  const stats = await one<{
    customers: string;
    owners: string;
    stores: string;
    pending: string;
    active: string;
    reports: string;
    suspended_users: string;
    commission: string;
    commission_today: string;
    orders_today: string;
    new_stores: string;
  }>(
    `select
       (select count(*) from users where role = 'customer' and suspended = false and demo = true)::text as customers,
       (select count(*) from users where role = 'workshop' and suspended = false and demo = true)::text as owners,
       (select count(*) from stores where suspended = false and demo = true)::text as stores,
       (select count(*) from listings where status = 'pending')::text as pending,
       (select count(*) from listings where status = 'active')::text as active,
       (select count(*) from reports where status = 'open')::text as reports,
       (select count(*) from users where suspended = true and demo = true)::text as suspended_users,
       (select coalesce(sum(fee), 0) from purchase_orders where status <> 'canceled')::text as commission,
       (select coalesce(sum(fee), 0) from purchase_orders where created_at::date = current_date)::text as commission_today,
       (select count(*) from purchase_orders where created_at::date = current_date)::text as orders_today,
       (select count(*) from stores where created_at >= date_trunc('week', now()))::text as new_stores`,
  );
  const s =
    stats ?? {
      customers: '0',
      owners: '0',
      stores: '0',
      pending: '0',
      active: '0',
      reports: '0',
      suspended_users: '0',
      commission: '0',
      commission_today: '0',
      orders_today: '0',
      new_stores: '0',
    };

  const [open, signup] = await Promise.all([marketOpen(), storeSignupOpen()]);

  const daily = await q<{ d: string; total: string }>(
    `select to_char(created_at::date, 'YYYY-MM-DD') as d, coalesce(sum(amount), 0)::text as total
       from purchase_orders
      where created_at >= now() - interval '7 days'
      group by 1 order by 1`,
  ).catch(() => []);
  const byDay = new Map(daily.map((r) => [r.d, Number(r.total)]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      label: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' }).format(d),
      value: byDay.get(d.toISOString().slice(0, 10)) ?? 0,
    };
  });

  const [orders, stores, reports] = await Promise.all([
    q<{ code: string; title: string; amount: string; fee: string; status: string; created_at: string; store_name: string | null }>(
      `select p.code, p.title, p.amount, p.fee, p.status, p.created_at, s.name as store_name
         from purchase_orders p left join stores s on s.id = p.store_id
        order by p.created_at desc limit 12`,
    ).catch(() => []),
    q<{ name: string; slug: string; created_at: string; verified: boolean; suspended: boolean }>(
      'select name, slug, created_at, verified, suspended from stores order by created_at desc limit 12',
    ).catch(() => []),
    q<{ id: string; reason: string; status: string; created_at: string }>(
      'select id, reason, status, created_at from reports order by created_at desc limit 12',
    ).catch(() => []),
  ]);

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">لوحة الإدارة</span>
        <h1 className="h2">المنصة</h1>
        <p className="small dim">{ADMIN_NOTE}</p>
      </div>

      <div className="stat-row" style={{ marginBottom: 10 }}>
        <div className="stat-tile"><b className="num">{s.orders_today}</b><span>أوردر النهاردة</span></div>
        <div className="stat-tile"><b className="num">{egp(s.commission)}</b><span>عمولة المنصة</span></div>
      </div>
      <div className="stat-row" style={{ marginBottom: 12 }}>
        <div className="stat-tile"><b className="num">{s.new_stores}</b><span>تاجر جديد هذا الأسبوع</span></div>
        <div className="stat-tile"><b className="num">{s.reports}</b><span>بلاغات مفتوحة</span></div>
        <div className="stat-tile"><b className="num">{s.stores}</b><span>متجر شغّال</span></div>
      </div>

      <div className="card stack" style={{ gap: 8, marginBottom: 14 }}>
        <div className="row between">
          <b className="small">حجم المبيعات · 7 أيام</b>
          <span className="tiny dim">{egp(week.reduce((sum, d) => sum + d.value, 0))}</span>
        </div>
        <SalesChart days={week} />
      </div>

      <div className="row wrap" style={{ gap: 6, marginBottom: 12 }}>
        <span className={`badge ${open ? 'badge--ok' : 'badge--warn'}`}>السوق {open ? 'مفتوح' : 'مقفول'}</span>
        <span className={`badge ${signup ? 'badge--ok' : 'badge--warn'}`}>تسجيل المحلات {signup ? 'مفتوح' : 'مقفول'}</span>
        <span className="badge badge--muted">{s.pending} إعلان مستني موافقة</span>
        <span className="badge badge--muted">{s.active} إعلان معروض</span>
      </div>

      <div className="seg" style={{ marginBottom: 12 }}>
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin?tab=${t.key}`} aria-current={tab === t.key ? 'page' : undefined}>{t.label}</Link>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="list">
          {orders.map((o) => (
            <div key={o.code} className="card row" style={{ gap: 10 }}>
              <div className="grow stack" style={{ gap: 1 }}>
                <b className="small">{o.title}</b>
                <span className="tiny dim">{o.store_name ?? 'متجر'} · <span className="mono">{o.code}</span></span>
                <span className="tiny dim">{when(o.created_at)}</span>
              </div>
              <div className="stack" style={{ gap: 2, alignItems: 'flex-end' }}>
                <b className="num small">{egp(o.amount)}</b>
                <span className="tiny dim num">عمولة {egp(o.fee)}</span>
              </div>
            </div>
          ))}
          {orders.length === 0 && <div className="empty">مفيش أوردرات لسه.</div>}
        </div>
      )}

      {tab === 'stores' && (
        <div className="list">
          {stores.map((st) => (
            <Link key={st.slug} href="/admin/stores" className="item item--link">
              <span className="grow stack" style={{ gap: 1 }}>
                <b className="small">{st.name}</b>
                <span className="tiny dim">{when(st.created_at)}</span>
              </span>
              {st.suspended ? (
                <span className="badge badge--danger">موقوف</span>
              ) : st.verified ? (
                <span className="badge badge--ok">موثّق</span>
              ) : (
                <span className="badge badge--muted">نشط</span>
              )}
            </Link>
          ))}
          {stores.length === 0 && <div className="empty">مفيش متاجر.</div>}
        </div>
      )}

      {tab === 'reports' && (
        <div className="list">
          {reports.map((r) => (
            <Link key={r.id} href="/admin/reports" className="item item--link">
              <span className="grow stack" style={{ gap: 1 }}>
                <b className="small">{r.reason}</b>
                <span className="tiny dim">{when(r.created_at)}</span>
              </span>
              <span className={`badge ${r.status === 'open' ? 'badge--warn' : 'badge--ok'}`}>
                {r.status === 'open' ? 'مفتوح' : 'اتحل'}
              </span>
            </Link>
          ))}
          {reports.length === 0 && <div className="empty">مفيش بلاغات.</div>}
        </div>
      )}

      <div className="card stack" style={{ gap: 8, marginTop: 14 }}>
        <span className="card-title">التحكم</span>
        <div className="grid g2">
          <Link className="item item--link" href="/admin/users"><div className="grow"><b className="small">الحسابات</b><div className="tiny dim">إيقاف أو رجوع حساب</div></div></Link>
          <Link className="item item--link" href="/admin/stores"><div className="grow"><b className="small">المتاجر</b><div className="tiny dim">إيقاف متجر أو توثيقه</div></div></Link>
          <Link className="item item--link" href="/admin/listings"><div className="grow"><b className="small">الإعلانات</b><div className="tiny dim">مراجعة الإعلانات المستنية</div></div></Link>
          <Link className="item item--link" href="/admin/ops"><div className="grow"><b className="small">إعدادات المنصة</b><div className="tiny dim">فتح/قفل السوق والتسجيل</div></div></Link>
          <Link className="item item--link" href="/admin/audit"><div className="grow"><b className="small">سجل الإجراءات</b><div className="tiny dim">كل إجراء إداري متسجل</div></div></Link>
        </div>
        <p className="tiny dim">
          الإدارة مش بتقرا الشاتات الخاصة بين العميل والبائع. المراجعة بتيجي من بلاغات المستخدمين أو من بيانات الإعلان نفسه.
        </p>
      </div>
    </>
  );
}
