import AdminActionButton from '@/components/AdminActionButton';
import { q } from '@/lib/db';
import { when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'البلاغات — إدارة صلّحلي' };

type Row = {
  id: string;
  target_type: string;
  target_id: string;
  reason: string;
  status: string;
  created_at: string;
  reporter: string | null;
  target_title: string | null;
};

export default async function AdminReportsPage() {
  const rows = await q<Row>(
    `select r.id, r.target_type, r.target_id, r.reason, r.status, r.created_at, u.name as reporter,
            case when r.target_type = 'listing' then (select title from listings where id = r.target_id)
                 else (select name from stores where id = r.target_id) end as target_title
       from reports r left join users u on u.id = r.reporter_id
      order by case r.status when 'open' then 0 else 1 end, r.created_at desc
      limit 80`,
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">البلاغات</span>
        <h1 className="h2">بلاغات المستخدمين</h1>
        <p className="small dim">
          البلاغ بيوصلك بسبب مكتوب من المستخدم ونوع الهدف. مفيش قراءة للشاتات الخاصة هنا، ولو احتجت تفاصيل أكتر دي حاجة
          محتاجة قرار منك.
        </p>
      </div>

      <div className="list">
        {rows.map((r) => (
          <div key={r.id} className="card stack" style={{ gap: 8 }}>
            <div className="row between wrap" style={{ gap: 6 }}>
              <div className="stack" style={{ gap: 2 }}>
                <b className="small">{r.target_title ?? 'هدف محذوف'}</b>
                <span className="tiny dim">
                  {r.target_type === 'listing' ? 'إعلان' : 'متجر'} · بلاغ من {r.reporter ?? 'مستخدم'} · {when(r.created_at)}
                </span>
              </div>
              <span className={`badge ${r.status === 'open' ? 'badge--warn' : 'badge--muted'}`}>
                {r.status === 'open' ? 'مفتوح' : r.status === 'resolved' ? 'اتحل' : 'اترفض'}
              </span>
            </div>
            <p className="small">{r.reason}</p>
            {r.status === 'open' && (
              <div className="row wrap" style={{ gap: 6 }}>
                <AdminActionButton op="report.status" id={r.id} status="resolved" label="اتحل" tone="soft" />
                <AdminActionButton op="report.status" id={r.id} status="dismissed" label="مش بلاغ" />
                {r.target_type === 'listing' && (
                  <AdminActionButton op="listing.status" id={r.target_id} status="suspended" label="أوقف الإعلان" tone="danger" />
                )}
                {r.target_type === 'store' && (
                  <AdminActionButton op="store.suspend" id={r.target_id} value={true} label="أوقف المتجر" tone="danger" />
                )}
              </div>
            )}
          </div>
        ))}
        {rows.length === 0 && <div className="empty">مفيش بلاغات لسه.</div>}
      </div>
    </>
  );
}
