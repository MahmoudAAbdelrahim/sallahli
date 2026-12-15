import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import ReportButton from '@/components/ReportButton';
import StartChatButton from '@/components/StartChatButton';
import { marketOpen } from '@/lib/admin';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp } from '@/lib/format';
import { MONEY_DEMO_NOTE, PLATFORM_ROLE, SPEC_FIELDS, categoryLabel, type Specs } from '@/lib/market';

export const dynamic = 'force-dynamic';

type ListingRow = {
  id: string;
  title: string;
  price: string;
  condition: string | null;
  area: string | null;
  image_url: string | null;
  description: string | null;
  category: string | null;
  specs: Specs | null;
  verified: boolean;
  store_id: string | null;
  store_name: string | null;
  store_slug: string | null;
  store_about: string | null;
  store_demo: boolean | null;
  store_verified: boolean | null;
  seller_id: string | null;
  seller_name: string | null;
  status: string;
};

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (!(await marketOpen())) notFound();

  const row = await one<ListingRow>(
    `select l.id, l.title, l.price, l.condition, l.area, l.image_url, l.description, l.category, l.specs, l.verified,
            s.id as store_id, s.name as store_name, s.slug as store_slug, s.about as store_about,
            s.demo as store_demo, s.verified as store_verified,
            coalesce(s.owner_id, l.seller_user_id) as seller_id,
            su.name as seller_name, l.status
       from listings l
       left join stores s on s.id = l.store_id
       left join users su on su.id = coalesce(s.owner_id, l.seller_user_id)
      where l.id = $1 and l.status in ('active','sold')
      limit 1`,
    [id],
  );
  if (!row) notFound();

  const rating = row.store_id
    ? await one<{ avg: string | null; n: string }>(
        'select round(avg(rating)::numeric, 1)::text as avg, count(*)::text as n from store_reviews where store_id = $1',
        [row.store_id],
      )
    : null;

  const specs = row.specs ?? {};
  const sold = row.status !== 'active';
  const chatBlocked = sold
    ? 'الإعلان مش متاح للبيع دلوقتي'
    : !row.seller_id
      ? 'الإعلان ده مش مربوط ببائع بحساب'
      : user && row.seller_id === user.id
        ? 'ده إعلانك انت'
        : undefined;
  const specRows = SPEC_FIELDS.filter((f) => specs[f.key]);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 16, paddingBottom: 30 }}>
        <nav className="row tiny dim" style={{ gap: 6, marginBottom: 10 }}>
          <Link href="/market">السوق</Link>
          <span>·</span>
          <span>{categoryLabel(row.category)}</span>
        </nav>

        <div className="detail-grid">
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="photo photo--1x1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={row.image_url ?? '/img/listing-phone.jpg'} alt={row.title} />
            </div>
          </div>
          <div className="stack" style={{ gap: 12 }}>
            <div className="stack" style={{ gap: 6 }}>
              <span className="eyebrow">{categoryLabel(row.category)}</span>
              <h1 className="h2">{row.title}</h1>
              <div className="row wrap" style={{ gap: 8 }}>
                {row.condition && <span className="badge badge--muted">{row.condition}</span>}
                {row.verified && <span className="badge badge--ok">موثّق</span>}
                {row.area && <span className="badge badge--muted">{row.area}</span>}
              </div>
            </div>
            <b className="num price-lg">{egp(row.price)}</b>
            {row.description && <p className="muted small">{row.description}</p>}
            <div className="row wrap" style={{ gap: 8 }}>
              {sold ? (
                <span className="badge badge--muted">اتباع</span>
              ) : (
                <Link className="btn" href={`/checkout/${row.id}`}>اشتري وادفع للمنصة</Link>
              )}
              <StartChatButton listingId={row.id} signedIn={!!user} disabledReason={chatBlocked} />
              <Link className="btn btn--ghost" href={`/compare?a=${row.id}`}>قارن بجهاز تاني</Link>
            </div>
            {row.seller_name && (
              <p className="small dim">
                البائع: <b>{row.seller_name}</b> · الشات بينك وبينه على الجهاز ده، والدفع بيعدي على المنصة.
              </p>
            )}
            <div className="note note--info small">{PLATFORM_ROLE}</div>
            <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
              <ReportButton targetType="listing" targetId={row.id} />
            </div>
            <div className="note small">{MONEY_DEMO_NOTE}</div>

            {row.store_id && (
              <Link href={`/stores/${row.store_slug}`} className="card row" style={{ gap: 12 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="thumb" src="/img/shop.jpg" alt="" />
                <div className="grow stack" style={{ gap: 2 }}>
                  <b className="small">
                    {row.store_name}
                    {row.store_demo ? <span className="badge badge--muted" style={{ marginInlineStart: 6 }}>بيانات تجريبية</span> : null}
                  </b>
                  <span className="tiny dim">
                    {rating?.avg ? `★ ${rating.avg} من ${rating.n} تقييم` : 'لسه مفيش تقييمات'} · صفحة المتجر
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>

        <section className="sect">
          <div className="sect-head">
            <h2 className="h2">المواصفات</h2>
          </div>
          {specRows.length > 0 ? (
            <div className="card">
              <div className="scroll-x">
                <table className="table spec-table">
                  <tbody>
                    {specRows.map((f) => (
                      <tr key={f.key}>
                        <th style={{ width: 160 }}>{f.label}</th>
                        <td>{specs[f.key]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="empty">المتجر لسه مضافش مواصفات للجهاز ده.</div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
