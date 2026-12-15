import Link from 'next/link';
import AdminActionButton from '@/components/AdminActionButton';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الإعلانات — إدارة صلّحلي' };

type Row = {
  id: string;
  title: string;
  price: string;
  status: string;
  featured: boolean;
  store_name: string | null;
  seller_name: string | null;
};

const STATUS: Record<string, { label: string; tone: string }> = {
  active: { label: 'معروض', tone: 'badge--ok' },
  pending: { label: 'مستني موافقة', tone: 'badge--warn' },
  suspended: { label: 'موقوف', tone: 'badge--danger' },
  rejected: { label: 'مرفوض', tone: 'badge--muted' },
  sold: { label: 'اتباع', tone: 'badge--muted' },
};

export default async function AdminListingsPage() {
  const rows = await q<Row>(
    `select l.id, l.title, l.price, l.status, l.featured, s.name as store_name, u.name as seller_name
       from listings l
       left join stores s on s.id = l.store_id
       left join users u on u.id = coalesce(s.owner_id, l.seller_user_id)
      order by case l.status when 'pending' then 0 when 'active' then 1 else 2 end, l.created_at desc
      limit 120`,
  );
  const pending = rows.filter((r) => r.status === 'pending');

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الإعلانات</span>
        <h1 className="h2">مراجعة الإعلانات</h1>
        <p className="small dim">
          {pending.length} إعلان مستني موافقة. الإعلان اللي بيدخله عميل من «قدّم جهازك» بيقف على pending لحد ما توافق.
        </p>
      </div>

      <div className="list">
        {rows.map((l) => {
          const st = STATUS[l.status] ?? { label: l.status, tone: 'badge--muted' };
          return (
            <div key={l.id} className="card stack" style={{ gap: 8 }}>
              <div className="row between wrap" style={{ gap: 6 }}>
                <div className="stack" style={{ gap: 2 }}>
                  <b className="small">{l.title}</b>
                  <span className="tiny dim">
                    {l.store_name ?? l.seller_name ?? 'بدون بائع'} · <span className="num">{egp(l.price)}</span>
                  </span>
                </div>
                <div className="row wrap" style={{ gap: 4 }}>
                  <span className={`badge ${st.tone}`}>{st.label}</span>
                  {l.featured && <span className="badge">مميز</span>}
                </div>
              </div>
              <div className="row wrap" style={{ gap: 6 }}>
                {l.status !== 'active' && (
                  <AdminActionButton op="listing.status" id={l.id} status="active" label="وافق واعرض" tone="primary" />
                )}
                {l.status === 'pending' && (
                  <AdminActionButton op="listing.status" id={l.id} status="rejected" label="ارفض" tone="danger" />
                )}
                {l.status === 'active' && (
                  <AdminActionButton op="listing.status" id={l.id} status="suspended" label="أوقف الإعلان" tone="danger" />
                )}
                <AdminActionButton op="listing.feature" id={l.id} value={!l.featured} label={l.featured ? 'شيل التمييز' : 'ميّز الإعلان'} />
                <Link className="btn btn--sm btn--ghost" href={`/market/${l.id}`}>افتح الإعلان</Link>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <div className="empty">مفيش إعلانات لسه.</div>}
      </div>
    </>
  );
}
