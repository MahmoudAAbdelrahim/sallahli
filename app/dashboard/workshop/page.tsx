import Link from 'next/link';
import SalesChart from '@/components/SalesChart';
import StatusBadge from '@/components/StatusBadge';
import { requireUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import type { OrderStatus } from '@/lib/domain';
import { FEE_PCT } from '@/lib/market';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الورشة — صلّحلي' };

type Row = {
  id: string;
  code: string;
  device_type: string;
  fault: string;
  status: OrderStatus;
  quote: string | null;
  created_at: string;
  customer_name: string | null;
  technician_name: string | null;
};

/** A shop owner who runs a market store but has no repair workshop on this account. */
async function StoreOwnerHome({ user }: { user: { id: string; name: string } }) {
  const store = await one<{ id: string; name: string; slug: string; area: string | null; demo: boolean }>(
    'select id, name, slug, area, demo from stores where owner_id = $1 limit 1',
    [user.id],
  );
  if (!store) {
    return (
      <div className="stack" style={{ gap: 12, paddingTop: 16 }}>
        <h1 className="h2">أهلًا {user.name.split(' ')[0]}</h1>
        <div className="empty">مفيش محل مربوط بالحساب ده لسه.</div>
        <Link className="btn" href="/dashboard/store" style={{ alignSelf: 'flex-start' }}>افتح صفحة متجري</Link>
      </div>
    );
  }

  const s = await one<{ listings: string; active: string; balance: string; sales: string; chats: string }>(
    `select
       (select count(*) from listings where store_id = $1)::text as listings,
       (select count(*) from listings where store_id = $1 and status = 'active')::text as active,
       coalesce((select balance from wallets where store_id = $1), 0)::text as balance,
       (select count(*) from purchase_orders where store_id = $1)::text as sales,
       (select count(*) from listing_threads where seller_id = $2)::text as chats`,
    [store.id, user.id],
  );
  const stats = s ?? { listings: '0', active: '0', balance: '0', sales: '0', chats: '0' };

  const daily = await q<{ d: string; total: string }>(
    `select to_char(created_at::date, 'YYYY-MM-DD') as d, coalesce(sum(amount), 0)::text as total
       from purchase_orders
      where store_id = $1 and created_at >= now() - interval '7 days'
      group by 1 order by 1`,
    [store.id],
  ).catch(() => []);
  const byDay = new Map(daily.map((r) => [r.d, Number(r.total)]));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      label: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'short' }).format(d),
      value: byDay.get(key) ?? 0,
    };
  });

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">لوحة المحل</span>
        <h1 className="h2">{store.name}</h1>
        <p className="small dim">
          {store.area ?? 'أسيوط'} · {store.demo ? 'بيانات تجريبية' : 'محل مسجّل من صاحبه'}
        </p>
      </div>

      <div className="balance-card" style={{ marginBottom: 12 }}>
        <div className="row between">
          <span className="bc-label">الرصيد المتاح للسحب</span>
          <span className="bc-chip">محفظة تجريبية</span>
        </div>
        <div className="bc-value num">{egp(stats.balance)}</div>
        <div className="bc-note">قيد التسوية: {stats.sales} أوردر · التحويل للمحفظة بعد التسليم</div>
        <div className="bc-actions">
          <Link className="bc-btn bc-btn--solid" href="/dashboard/wallet">اسحب</Link>
          <Link className="bc-btn" href="/dashboard/revenue">كشف الحساب</Link>
        </div>
      </div>

      <div className="stat-row" style={{ marginBottom: 12 }}>
        <div className="stat-tile"><b className="num">{stats.sales}</b><span>أوردر</span></div>
        <div className="stat-tile"><b className="num">{stats.active}</b><span>جهاز معروض</span></div>
        <div className="stat-tile"><b className="num">{FEE_PCT}%</b><span>عمولة المنصة</span></div>
      </div>

      <div className="card stack" style={{ gap: 8, marginBottom: 14 }}>
        <div className="row between">
          <b className="small">مبيعات آخر 7 أيام</b>
          <span className="tiny dim">{egp(week.reduce((sum, d) => sum + d.value, 0))}</span>
        </div>
        <SalesChart days={week} />
      </div>

      <div className="dash-grid dash-grid--2">
        <div className="card stack" style={{ gap: 10 }}>
          <span className="card-title">إدارة المحل</span>
          <div className="grid g2">
            <Link className="item item--link" href="/dashboard/store">
              <div className="grow"><b className="small">متجري</b><div className="tiny dim">ضيف أجهزة وعدّل المعروض</div></div>
            </Link>
            <Link className="item item--link" href="/dashboard/wallet">
              <div className="grow"><b className="small">المحفظة</b><div className="tiny dim">النسبة والصافي والسحب</div></div>
            </Link>
            <Link className="item item--link" href="/dashboard/ads">
              <div className="grow"><b className="small">الإعلانات</b><div className="tiny dim">اشتراكات شهرية اختيارية</div></div>
            </Link>
            <Link className="item item--link" href="/dashboard/chat">
              <div className="grow"><b className="small">الشات</b><div className="tiny dim">{stats.chats} محادثة على إعلاناتك</div></div>
            </Link>
          </div>
        </div>

        <div className="card stack" style={{ gap: 8 }}>
          <span className="card-title">صلاحيات الحساب</span>
          <p className="small muted">
            الحساب ده بيدير محل واحد بس: أجهزته ومبيعاته ومحفظته. مفيش أي وصول لبيانات محلات تانية أو لصلاحيات إدارة المنصة.
          </p>
          <p className="small muted">
            لو عايز تربط ورشة صيانة بالحساب ده كمان، ده إعداد منفصل مش جزء من تسجيل المحل.
          </p>
          <Link className="btn btn--ghost btn--sm" href={`/stores/${store.slug}`} style={{ alignSelf: 'flex-start' }}>
            شوف صفحة المحل زي ما العملاء شايفينها
          </Link>
        </div>
      </div>
    </>
  );
}

export default async function WorkshopDashboard() {
  const user = await requireUser('workshop');
  if (!user.workshop_id) return <StoreOwnerHome user={user} />;

  const [orders, stats] = await Promise.all([
    q<Row>(
      `select o.id, o.code, o.device_type, o.fault, o.status, o.quote, o.created_at,
              c.name as customer_name, t.name as technician_name
         from orders o
         left join users c on c.id = o.customer_id
         left join technicians t on t.id = o.technician_id
        where o.workshop_id = $1 and o.status not in ('delivered','canceled')
        order by o.created_at desc limit 8`,
      [user.workshop_id],
    ),
    q<{ open: string; ready: string; today: string; month_revenue: string; low_stock: string; techs: string }>(
      `select
        (select count(*) from orders where workshop_id = $1 and status not in ('delivered','canceled'))::text as open,
        (select count(*) from orders where workshop_id = $1 and status = 'ready')::text as ready,
        (select count(*) from orders where workshop_id = $1 and created_at::date = current_date)::text as today,
        (select coalesce(sum(coalesce(final_total, quote, 0)),0) from orders where workshop_id = $1 and status = 'delivered' and delivered_at >= date_trunc('month', now()))::text as month_revenue,
        (select count(*) from inventory where workshop_id = $1 and qty <= 2)::text as low_stock,
        (select count(*) from technicians where workshop_id = $1 and active = true)::text as techs`,
      [user.workshop_id],
    ),
  ]);

  const s = stats[0] ?? { open: '0', ready: '0', today: '0', month_revenue: '0', low_stock: '0', techs: '0' };

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">لوحة الإدارة</span>
        <h1 className="h2">{user.workshop_name ?? 'ورشتك'}</h1>
        <p className="small dim">إدارة المحل: الطلبات، الفنيين، المخزون، والإيرادات.</p>
      </div>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="stat"><b className="num">{s.open}</b><span>طلب شغّال</span></div>
        <div className="stat"><b className="num">{s.today}</b><span>طلبات النهاردة</span></div>
        <div className="stat"><b className="num">{s.ready}</b><span>جاهز للتسليم</span></div>
        <div className="stat"><b className="num">{egp(s.month_revenue)}</b><span>إيراد الشهر</span></div>
      </div>

      <div className="dash-grid dash-grid--2">
        <div className="card stack" style={{ gap: 10 }}>
          <div className="row between">
            <span className="card-title">طلبات شغّالة</span>
            <Link className="link small" href="/dashboard/orders">الكل</Link>
          </div>
          <div className="list">
            {orders.map((o) => (
              <Link key={o.id} href={`/dashboard/orders/${o.id}`} className="item item--link">
                <div className="grow">
                  <b className="small">{o.device_type} · {o.fault}</b>
                  <div className="tiny dim">
                    {o.customer_name ?? 'عميل'} · {when(o.created_at)}
                    {o.technician_name ? ` · ${o.technician_name}` : ' · بدون فني'}
                  </div>
                </div>
                <StatusBadge status={o.status} />
              </Link>
            ))}
            {orders.length === 0 && <div className="empty">مفيش طلبات شغّالة. أول ما عميل يطلب، هيظهر هنا.</div>}
          </div>
        </div>

        <div className="stack" style={{ gap: 14 }}>
          <div className="card stack" style={{ gap: 10 }}>
            <span className="card-title">إدارة</span>
            <div className="grid g2">
              <Link className="item item--link" href="/dashboard/technicians">
                <div className="grow"><b className="small">الفنيين</b><div className="tiny dim">{s.techs} فني متاح</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/inventory">
                <div className="grow"><b className="small">المخزون</b><div className="tiny dim">{s.low_stock} صنف قرب يخلص</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/revenue">
                <div className="grow"><b className="small">الإيرادات</b><div className="tiny dim">تقارير الشهر</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/images">
                <div className="grow"><b className="small">صور الموقع</b><div className="tiny dim">غيّر أي صورة</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/wallet">
                <div className="grow"><b className="small">المحفظة</b><div className="tiny dim">النسبة والصافي</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/store">
                <div className="grow"><b className="small">متجري</b><div className="tiny dim">أجهزة السوق</div></div>
              </Link>
              <Link className="item item--link" href="/dashboard/ads">
                <div className="grow"><b className="small">الإعلانات</b><div className="tiny dim">اشتراكات اختيارية</div></div>
              </Link>
            </div>
          </div>
          <div className="card stack" style={{ gap: 8 }}>
            <span className="card-title">الشات</span>
            <p className="small muted">رسايل العملاء بتوصلك في تاب «الشات»، وكل رسالة مربوطة بطلبها.</p>
            <Link className="btn btn--ghost btn--sm" href="/dashboard/chat" style={{ alignSelf: 'flex-start' }}>افتح المحادثات</Link>
          </div>
        </div>
      </div>
    </>
  );
}
