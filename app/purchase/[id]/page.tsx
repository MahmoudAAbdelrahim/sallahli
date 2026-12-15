import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import ReviewForm from '@/components/ReviewForm';
import { getSessionUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { egp, when } from '@/lib/format';
import { MONEY_DEMO_NOTE, PLATFORM_ROLE } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إيصال العملية — صلّحلي' };

export default async function PurchasePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  const { id } = await params;
  if (!user) notFound();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const row = await one<{
    id: string;
    code: string;
    title: string;
    amount: string;
    fee_pct: string;
    fee: string;
    net: string;
    method: string;
    status: string;
    simulated: boolean;
    created_at: string;
    store_id: string;
    store_name: string;
    store_slug: string;
    listing_id: string | null;
  }>(
    `select p.id, p.code, p.title, p.amount, p.fee_pct, p.fee, p.net, p.method, p.status, p.simulated, p.created_at,
            s.id as store_id, s.name as store_name, s.slug as store_slug, p.listing_id
       from purchase_orders p join stores s on s.id = p.store_id
      where p.id = $1 and p.buyer_id = $2 limit 1`,
    [id, user.id],
  );
  if (!row) notFound();

  const reviewed = await one<{ n: string }>('select count(*)::text as n from store_reviews where purchase_id = $1', [row.id]);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30, maxWidth: 720 }}>
        <div className="card stack" style={{ gap: 10 }}>
          <div className="row between">
            <span className="badge badge--ok">العملية اتسجلت</span>
            {row.simulated && <span className="badge badge--warn">دفع تجريبي</span>}
          </div>
          <h1 className="h3">{row.title}</h1>
          <span className="small dim">كود العملية <b className="mono">{row.code}</b> · {when(row.created_at)}</span>
          <hr className="hr" />
          <div className="row between small"><span className="muted">المتجر</span><Link className="link" href={`/stores/${row.store_slug}`}>{row.store_name}</Link></div>
          <div className="row between small"><span className="muted">طريقة الدفع</span><span>{row.method === 'vodafone_cash' ? 'فودافون كاش (تجريبي)' : 'كاش عند الاستلام'}</span></div>
          <div className="row between small"><span className="muted">المبلغ</span><b className="num">{egp(row.amount)}</b></div>
          <div className="row between small"><span className="muted">نسبة المنصة ({Number(row.fee_pct)}%)</span><b className="num">{egp(row.fee)}</b></div>
          <div className="row between small"><span className="muted">اللي بيتسجل للمتجر</span><b className="num">{egp(row.net)}</b></div>
        </div>

        <div className="note note--info small" style={{ marginTop: 12 }}>{PLATFORM_ROLE}</div>
        <div className="note small" style={{ marginTop: 8 }}>{MONEY_DEMO_NOTE}</div>

        <div style={{ marginTop: 14 }}>
          {Number(reviewed?.n ?? '0') === 0 ? (
            <ReviewForm purchaseId={row.id} />
          ) : (
            <div className="note note--ok small">قيّمت العملية دي بالفعل. شكرًا!</div>
          )}
        </div>

        <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
          <Link className="btn" href="/market">كمّل في السوق</Link>
          <Link className="btn btn--ghost" href="/dashboard/purchases">كل عملياتي</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
