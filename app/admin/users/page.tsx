import AdminActionButton from '@/components/AdminActionButton';
import { q } from '@/lib/db';
import { when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الحسابات — إدارة صلّحلي' };

type Row = {
  id: string;
  name: string;
  phone_last3: string | null;
  email: string | null;
  role: string;
  suspended: boolean;
  created_at: string;
  orders: string;
  listings: string;
};

const ROLE_LABEL: Record<string, string> = {
  customer: 'عميل',
  workshop: 'صاحب محل',
  admin: 'إدارة المنصة',
};

/** The query only ever selects the last three digits, so no full number reaches the page. */
function maskPhone(last3: string | null): string {
  if (!last3) return '—';
  return `${'•'.repeat(8)}${last3}`;
}

export default async function AdminUsersPage() {
  const rows = await q<Row>(
    `select u.id, u.name, right(u.phone, 3) as phone_last3, u.email, u.role, u.suspended, u.created_at,
            (select count(*) from orders o where o.customer_id = u.id)::text as orders,
            (select count(*) from listings l where l.seller_user_id = u.id or l.store_id in (select id from stores where owner_id = u.id))::text as listings
       from users u
      where u.demo = true
      order by u.suspended desc, u.created_at desc
      limit 100`,
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الحسابات</span>
        <h1 className="h2">العملاء وأصحاب المحلات</h1>
        <p className="small dim">الإيقاف بيمنع الدخول فورًا وبيقطع الجلسات المفتوحة. الإدارة مش بتتوقف من هنا.</p>
        <p className="tiny dim">
          الشاشة دي بتعرض الحسابات التجريبية بس، وأرقام الموبايل متقفلة ما عدا آخر ٣ أرقام. الحسابات الحقيقية مش
          متاحة من هنا ولا من أي إجراء إداري.
        </p>
      </div>

      <div className="list">
        {rows.map((u) => (
          <div key={u.id} className="card stack" style={{ gap: 8 }}>
            <div className="row between wrap" style={{ gap: 6 }}>
              <div className="stack" style={{ gap: 2 }}>
                <b className="small">{u.name}</b>
                <span className="tiny dim">
                  {ROLE_LABEL[u.role] ?? u.role} · {maskPhone(u.phone_last3)} · {when(u.created_at)}
                </span>
              </div>
              <span className={`badge ${u.suspended ? 'badge--danger' : 'badge--ok'}`}>
                {u.suspended ? 'موقوف' : 'شغّال'}
              </span>
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="badge badge--muted">{u.orders} طلب صيانة</span>
              <span className="badge badge--muted">{u.listings} إعلان</span>
            </div>
            {u.role !== 'admin' && (
              <div className="row wrap" style={{ gap: 6 }}>
                {u.suspended ? (
                  <AdminActionButton op="user.suspend" id={u.id} value={false} label="رجّع الحساب" tone="soft" />
                ) : (
                  <AdminActionButton op="user.suspend" id={u.id} value={true} label="أوقف الحساب" tone="danger" />
                )}
              </div>
            )}
          </div>
        ))}
        {rows.length === 0 && <div className="empty">مفيش حسابات لسه.</div>}
      </div>
    </>
  );
}
