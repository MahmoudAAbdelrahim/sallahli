import Link from 'next/link';
import { ADMIN_NOTE, marketOpen, storeSignupOpen } from '@/lib/admin';
import { one } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إدارة المنصة — صلّحلي' };

export default async function AdminHome() {
  const stats = await one<{
    customers: string;
    owners: string;
    stores: string;
    pending: string;
    active: string;
    reports: string;
    suspended_users: string;
  }>(
    `select
       (select count(*) from users where role = 'customer' and suspended = false and demo = true)::text as customers,
       (select count(*) from users where role = 'workshop' and suspended = false and demo = true)::text as owners,
       (select count(*) from stores where suspended = false and demo = true)::text as stores,
       (select count(*) from listings where status = 'pending')::text as pending,
       (select count(*) from listings where status = 'active')::text as active,
       (select count(*) from reports where status = 'open')::text as reports,
       (select count(*) from users where suspended = true and demo = true)::text as suspended_users`,
  );
  const s = stats ?? { customers: '0', owners: '0', stores: '0', pending: '0', active: '0', reports: '0', suspended_users: '0' };
  const [open, signup] = await Promise.all([marketOpen(), storeSignupOpen()]);

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">إدارة المنصة</span>
        <h1 className="h2">كل حاجة في مكان واحد</h1>
        <p className="small dim">{ADMIN_NOTE}</p>
      </div>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="stat"><b className="num">{s.customers}</b><span>عميل</span></div>
        <div className="stat"><b className="num">{s.owners}</b><span>صاحب محل</span></div>
        <div className="stat"><b className="num">{s.stores}</b><span>متجر شغّال</span></div>
        <div className="stat"><b className="num">{s.reports}</b><span>بلاغ مفتوح</span></div>
      </div>

      <div className="card stack" style={{ gap: 10, marginBottom: 14 }}>
        <div className="row between wrap" style={{ gap: 8 }}>
          <span className="card-title">حالة المنصة</span>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className={`badge ${open ? 'badge--ok' : 'badge--warn'}`}>السوق {open ? 'مفتوح' : 'مقفول'}</span>
            <span className={`badge ${signup ? 'badge--ok' : 'badge--warn'}`}>تسجيل المحلات {signup ? 'مفتوح' : 'مقفول'}</span>
          </div>
        </div>
        <div className="kv"><span>إعلانات مستنية موافقة</span><b className="num">{s.pending}</b></div>
        <div className="kv"><span>إعلانات معروضة</span><b className="num">{s.active}</b></div>
        <div className="kv"><span>حسابات موقوفة</span><b className="num">{s.suspended_users}</b></div>
        <Link className="btn btn--ghost btn--sm" href="/admin/listings" style={{ alignSelf: 'flex-start' }}>
          راجع الإعلانات المستنية
        </Link>
      </div>

      <div className="card stack" style={{ gap: 10 }}>
        <span className="card-title">التحكم</span>
        <div className="grid g2">
          <Link className="item item--link" href="/admin/users"><div className="grow"><b className="small">الحسابات</b><div className="tiny dim">إيقاف أو رجوع حساب</div></div></Link>
          <Link className="item item--link" href="/admin/stores"><div className="grow"><b className="small">المتاجر</b><div className="tiny dim">إيقاف متجر أو توثيقه</div></div></Link>
          <Link className="item item--link" href="/admin/reports"><div className="grow"><b className="small">البلاغات</b><div className="tiny dim">مراجعة بلاغات المستخدمين</div></div></Link>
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
