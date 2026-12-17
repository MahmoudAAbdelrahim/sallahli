import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import RateForm from '@/components/RateForm';
import TopBar from '@/components/TopBar';
import { IconCheck, IconDoc, IconTruck } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { COURIER } from '@/lib/demo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'قيّم تجربتك — صلّحلي' };

export default async function RatePage({ params }: { params: Promise<{ code: string }> }) {
  const user = await getSessionUser();
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).slice(0, 20);

  const order = user
    ? await one<{ id: string; code: string; device_type: string; fault: string; status: string }>(
        'select id, code, device_type, fault, status from orders where code = $1 and customer_id = $2 limit 1',
        [code, user.id],
      )
    : null;
  if (!order) notFound();

  const rated = await one<{ n: string }>(
    'select count(*)::text as n from order_ratings where order_id = $1 and user_id = $2',
    [order.id, user!.id],
  );

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30, maxWidth: 640 }}>
        <h1 className="h2" style={{ marginBottom: 4 }}>قيّم تجربتك</h1>
        <p className="small dim" style={{ marginBottom: 12 }}>{order.code} · {order.device_type} · {order.fault}</p>

        <div className="note note--ok small row" style={{ gap: 8, marginBottom: 12 }}>
          <IconCheck size={16} /> الطلب اتسلّم. تقييمك بيساعدنا نحسّن الاستلام والتغليف.
        </div>

        <div className="card row" style={{ gap: 10, marginBottom: 12 }}>
          <span className="mr-icon" style={{ width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--violet-wash)', color: 'var(--violet)' }}>
            <IconTruck size={17} />
          </span>
          <div className="grow stack" style={{ gap: 1 }}>
            <b className="small">{COURIER.name}</b>
            <span className="tiny dim">★ {COURIER.rating} · {COURIER.trips} رحلة · بيانات تجريبية</span>
          </div>
        </div>

        {Number(rated?.n ?? 0) > 0 ? (
          <div className="card stack" style={{ gap: 8 }}>
            <span className="badge badge--ok">قيّمت الطلب ده قبل كده</span>
            <span className="small muted">شكرًا، تقييمك محفوظ.</span>
          </div>
        ) : (
          <RateForm code={order.code} />
        )}

        <div className="card row" style={{ gap: 10, marginTop: 12 }}>
          <span className="mr-icon" style={{ width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--violet-wash)', color: 'var(--violet)' }}>
            <IconDoc size={17} />
          </span>
          <div className="grow stack" style={{ gap: 1 }}>
            <b className="small">شهادة فحص الجهاز</b>
            <span className="tiny dim">شوف نتيجة الفحص الكاملة للطلب ده</span>
          </div>
          <Link className="link small" href={`/inspection/${order.code}`}>افتح</Link>
        </div>

        <div className="note small" style={{ marginTop: 12 }}>
          التقييم بيتسجل على المنصة، ومفيش أثر ليه على أي مندوب أو متجر حقيقي في النسخة التجريبية.
        </div>

        <div className="row wrap" style={{ gap: 8, marginTop: 12 }}>
          <Link className="btn btn--ghost btn--sm" href="/orders">طلباتي</Link>
          <Link className="btn btn--ghost btn--sm" href={`/dispute/${order.code}`}>عندي مشكلة في الاستلام</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
