import AdminActionButton from '@/components/AdminActionButton';
import { marketOpen, storeSignupOpen } from '@/lib/admin';
import { one } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إعدادات المنصة — إدارة صلّحلي' };

export default async function AdminOpsPage() {
  const [open, signup, sim] = await Promise.all([
    marketOpen(),
    storeSignupOpen(),
    one<{ purchases: string; withdrawals: string; verifications: string; subs: string }>(
      `select
         (select count(*) from purchase_orders where simulated)::text as purchases,
         (select count(*) from withdrawals where simulated)::text as withdrawals,
         (select count(*) from verifications where simulated)::text as verifications,
         (select count(*) from ad_subscriptions where simulated)::text as subs`,
    ),
  ]);

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">إعدادات المنصة</span>
        <h1 className="h2">مفاتيح التشغيل</h1>
        <p className="small dim">المفاتيح دي بتتنفذ على السيرفر فورًا، وكل تغيير بيتسجل في سجل الإجراءات.</p>
      </div>

      <div className="card stack" style={{ gap: 12, marginBottom: 14 }}>
        <div className="row between wrap" style={{ gap: 8 }}>
          <div className="stack" style={{ gap: 2 }}>
            <b className="small">السوق مفتوح</b>
            <span className="tiny dim">لو قفلته، صفحات السوق والإعلانات والشراء بتتقفل للزوار.</span>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className={`badge ${open ? 'badge--ok' : 'badge--warn'}`}>{open ? 'مفتوح' : 'مقفول'}</span>
            <AdminActionButton op="setting.set" id="market_open" value={!open} label={open ? 'اقفل السوق' : 'افتح السوق'} tone={open ? 'danger' : 'primary'} />
          </div>
        </div>
        <hr className="hr" />
        <div className="row between wrap" style={{ gap: 8 }}>
          <div className="stack" style={{ gap: 2 }}>
            <b className="small">تسجيل أصحاب المحلات</b>
            <span className="tiny dim">لو قفلته، التسجيل كصاحب محل بيترفض على السيرفر. حسابات العملاء بتفضل شغالة.</span>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className={`badge ${signup ? 'badge--ok' : 'badge--warn'}`}>{signup ? 'مفتوح' : 'مقفول'}</span>
            <AdminActionButton op="setting.set" id="store_signup_open" value={!signup} label={signup ? 'اقفل التسجيل' : 'افتح التسجيل'} tone={signup ? 'danger' : 'primary'} />
          </div>
        </div>
      </div>

      <div className="card stack" style={{ gap: 8 }}>
        <span className="card-title">بيانات تجريبية على المنصة</span>
        <div className="kv"><span>عمليات شراء محاكاة</span><b className="num">{sim?.purchases ?? '0'}</b></div>
        <div className="kv"><span>طلبات سحب محاكاة</span><b className="num">{sim?.withdrawals ?? '0'}</b></div>
        <div className="kv"><span>توثيقات تجريبية</span><b className="num">{sim?.verifications ?? '0'}</b></div>
        <div className="kv"><span>اشتراكات إعلانات</span><b className="num">{sim?.subs ?? '0'}</b></div>
        <p className="tiny dim">كل الأرقام دي محاكاة على النسخة التجريبية، مفيش فلوس حقيقية ولا بيانات هوية حقيقية.</p>
      </div>
    </>
  );
}
