import { q } from '@/lib/db';
import { when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'سجل الإجراءات — إدارة صلّحلي' };

type Row = { id: string; action: string; entity: string | null; entity_id: string | null; created_at: string; actor: string | null };

const ACTION_LABEL: Record<string, string> = {
  'listing.active': 'موافقة على إعلان وعرضه',
  'listing.pending': 'إرجاع إعلان للمراجعة',
  'listing.rejected': 'رفض إعلان',
  'listing.suspended': 'إيقاف إعلان',
  'listing.feature': 'تمييز إعلان',
  'listing.unfeature': 'شيل تمييز إعلان',
  'user.suspend': 'إيقاف حساب',
  'user.restore': 'إرجاع حساب',
  'store.suspend': 'إيقاف متجر',
  'store.restore': 'إرجاع متجر',
  'store.verify': 'توثيق متجر',
  'store.unverify': 'شيل توثيق متجر',
  'report.resolved': 'إغلاق بلاغ كمحلول',
  'report.dismissed': 'رفض بلاغ',
  'report.open': 'إعادة فتح بلاغ',
  'market_open.on': 'فتح السوق',
  'market_open.off': 'قفل السوق',
  'store_signup_open.on': 'فتح تسجيل المحلات',
  'store_signup_open.off': 'قفل تسجيل المحلات',
  'admin_password_login.disabled': 'إيقاف دخول الإدارة بكلمة السر',
  'store_self_register': 'تسجيل محل جديد من صاحبه',
};

const ENTITY_LABEL: Record<string, string> = {
  listings: 'إعلان',
  users: 'حساب',
  stores: 'متجر',
  reports: 'بلاغ',
  platform_settings: 'إعداد',
};

export default async function AdminAuditPage() {
  const rows = await q<Row>(
    `select a.id::text, a.action, a.entity, a.entity_id, a.created_at, u.name as actor
       from audit_log a left join users u on u.id = a.actor_id
      order by a.created_at desc
      limit 80`,
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">سجل الإجراءات</span>
        <h1 className="h2">كل إجراء إداري متسجل</h1>
        <p className="small dim">مين عمل إيه وامتى. السجل للقراءة بس ومفيش حذف من الواجهة.</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll-x">
          <table className="table">
            <thead>
              <tr>
                <th>الإجراء</th>
                <th>الهدف</th>
                <th>الوقت</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b className="small">{ACTION_LABEL[r.action] ?? r.action}</b>
                    <div className="tiny dim">{r.actor ?? 'النظام'}</div>
                  </td>
                  <td className="tiny dim">
                    {ENTITY_LABEL[r.entity ?? ''] ?? r.entity ?? '—'}
                    <div className="mono" style={{ fontSize: 11 }}>{r.entity_id?.slice(0, 8) ?? ''}</div>
                  </td>
                  <td className="tiny dim">{when(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <div className="empty">مفيش إجراءات متسجلة لسه.</div>}
      </div>
    </>
  );
}
