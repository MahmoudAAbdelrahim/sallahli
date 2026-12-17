import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import CopyCode from '@/components/CopyCode';
import { IconTag } from '@/components/Icons';
import { COUPONS, STORE_OFFERS } from '@/lib/demo';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'العروض والكوبونات — صلّحلي' };

export default async function OffersPage() {
  const user = await getSessionUser();
  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 4 }}>العروض والكوبونات</h1>
        <p className="small dim" style={{ marginBottom: 12 }}>{COUPONS.length} عروض متاحة · عيّنة للعرض</p>

        <div className="notice-card" style={{ marginBottom: 14 }}>
          <b className="row" style={{ gap: 8 }}><IconTag size={18} /> خصم 15% على اللابتوبات</b>
          <p>كود TECH15 · لحد 500 ج.م · على كل المتاجر</p>
          <div className="row" style={{ gap: 8, marginTop: 4 }}>
            <CopyCode code="TECH15" />
          </div>
        </div>

        <div className="stack" style={{ gap: 10, marginBottom: 16 }}>
          <b className="small">كوبوناتك</b>
          {COUPONS.map((c) => (
            <div key={c.code} className="coupon">
              <div className="coupon-body">
                <b className="small">{c.label}</b>
                <span className="tiny dim">{c.note}</span>
              </div>
              <CopyCode code={c.code} className="coupon-code" />
            </div>
          ))}
        </div>

        <div className="stack" style={{ gap: 10 }}>
          <b className="small">عروض المتاجر</b>
          {STORE_OFFERS.map((o) => (
            <div key={o.store} className="item">
              <span className="badge badge--ok">{o.tag}</span>
              <span className="grow stack" style={{ gap: 1 }}>
                <b className="small">{o.store}</b>
                <span className="tiny dim">{o.text}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="note small" style={{ marginTop: 14 }}>
          الأكواد والعروض دي نماذج عرض في النسخة التجريبية. مفيش خصم بيتحسب على دفع حقيقي، ومفيش كوبون بيتفعّل على أي متجر بره المنصة.
        </div>

        <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
          <Link className="btn btn--sm" href="/market">اتفرج على السوق</Link>
          <Link className="btn btn--sm btn--ghost" href="/points">نقاطي</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
