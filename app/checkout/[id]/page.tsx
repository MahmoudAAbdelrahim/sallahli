import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import CheckoutForm from '@/components/CheckoutForm';
import { marketOpen } from '@/lib/admin';
import { getSessionUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { egp } from '@/lib/format';
import { FEE_PCT, MONEY_DEMO_NOTE, PLATFORM_ROLE, feeSplit } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إتمام الشراء — صلّحلي' };

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (!(await marketOpen())) notFound();

  const row = await one<{ id: string; title: string; price: string; image_url: string | null; store_name: string | null; store_slug: string | null }>(
    `select l.id, l.title, l.price, l.image_url, s.name as store_name, s.slug as store_slug
       from listings l left join stores s on s.id = l.store_id
      where l.id = $1 and l.status = 'active' limit 1`,
    [id],
  );
  if (!row) notFound();

  const amount = Number(row.price);
  const split = feeSplit(amount, FEE_PCT);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30, maxWidth: 720 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">الدفع</span>
          <h1 className="h2">إتمام الشراء</h1>
        </div>

        <div className="card row" style={{ gap: 12, marginBottom: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="thumb" src={row.image_url ?? '/img/listing-phone.jpg'} alt="" />
          <div className="grow stack" style={{ gap: 2 }}>
            <b className="small">{row.title}</b>
            <span className="tiny dim">{row.store_name ?? 'متجر'}</span>
            <b className="num">{egp(amount)}</b>
          </div>
          <Link className="link small" href={`/market/${row.id}`}>رجوع</Link>
        </div>

        <div className="card stack" style={{ gap: 8, marginBottom: 14 }}>
          <b className="small">تفصيل المبلغ</b>
          <div className="kv"><span>سعر الجهاز</span><b className="num">{egp(amount)}</b></div>
          <div className="kv"><span>عمولة المنصة ({FEE_PCT}%)</span><b className="num">-{egp(split.fee)}</b></div>
          <div className="kv"><span>صافي المتجر</span><b className="num">{egp(split.net)}</b></div>
          <hr className="hr" />
          <b className="small">فلوسك بتمشي إزاي</b>
          <div className="tl-h">
            <div className="tl-h-step tl-h-step--done"><span className="tl-h-dot" /><b>تدفع للمنصة</b></div>
            <div className="tl-h-step tl-h-step--now"><span className="tl-h-dot" /><b>المنصة تخصم نسبتها</b></div>
            <div className="tl-h-step"><span className="tl-h-dot" /><b>الصافي لمحفظة المتجر</b></div>
          </div>
          <span className="tiny dim">الخطوات دي توضيح للدورة، والدفع نفسه تجريبي في النسخة دي.</span>
        </div>

        <CheckoutForm listingId={row.id} amount={amount} signedIn={!!user} feePct={FEE_PCT} />

        <div className="note note--info small" style={{ marginTop: 14 }}>{PLATFORM_ROLE}</div>
        <div className="note small" style={{ marginTop: 8 }}>{MONEY_DEMO_NOTE}</div>
      </main>
      <Footer />
    </>
  );
}
