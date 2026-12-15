import Link from 'next/link';
import AdminActionButton from '@/components/AdminActionButton';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المتاجر — إدارة صلّحلي' };

type Row = {
  id: string;
  name: string;
  slug: string;
  area: string | null;
  demo: boolean;
  verified: boolean;
  suspended: boolean;
  owner_name: string | null;
  listings: string;
  active: string;
};

export default async function AdminStoresPage() {
  const rows = await q<Row>(
    `select s.id, s.name, s.slug, s.area, s.demo, s.verified, s.suspended, u.name as owner_name,
            (select count(*) from listings l where l.store_id = s.id)::text as listings,
            (select count(*) from listings l where l.store_id = s.id and l.status = 'active')::text as active
       from stores s left join users u on u.id = s.owner_id
      where s.demo = true
      order by s.suspended desc, s.created_at desc
      limit 100`,
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">المتاجر</span>
        <h1 className="h2">إدارة المتاجر</h1>
        <p className="small dim">إيقاف المتجر بيشيل كل إعلاناته من السوق. الرجوع بيرجّع الإعلانات اللي كانت معروضة.</p>
      </div>

      <div className="list">
        {rows.map((s) => (
          <div key={s.id} className="card stack" style={{ gap: 8 }}>
            <div className="row between wrap" style={{ gap: 6 }}>
              <div className="stack" style={{ gap: 2 }}>
                <b className="small">{s.name}</b>
                <span className="tiny dim">
                  {s.owner_name ?? 'بدون مالك'} · {s.area ?? 'أسيوط'} · {s.active} إعلان معروض من {s.listings}
                </span>
              </div>
              <div className="row wrap" style={{ gap: 4 }}>
                {s.demo && <span className="badge badge--muted">بيانات تجريبية</span>}
                {s.verified && <span className="badge badge--ok">موثّق</span>}
                {s.suspended && <span className="badge badge--danger">موقوف</span>}
              </div>
            </div>
            <div className="row wrap" style={{ gap: 6 }}>
              {s.suspended ? (
                <AdminActionButton op="store.suspend" id={s.id} value={false} label="رجّع المتجر" tone="soft" />
              ) : (
                <AdminActionButton op="store.suspend" id={s.id} value={true} label="أوقف المتجر" tone="danger" />
              )}
              <AdminActionButton op="store.verify" id={s.id} value={!s.verified} label={s.verified ? 'شيل التوثيق' : 'وثّق المتجر'} />
              <Link className="btn btn--sm btn--ghost" href={`/stores/${s.slug}`}>صفحة المتجر</Link>
            </div>
          </div>
        ))}
        {rows.length === 0 && <div className="empty">مفيش متاجر لسه.</div>}
      </div>
    </>
  );
}
