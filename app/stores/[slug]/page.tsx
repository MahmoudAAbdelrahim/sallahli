import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import ReportButton from '@/components/ReportButton';
import { getSessionUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp, day } from '@/lib/format';
import { categoryLabel } from '@/lib/market';

export const dynamic = 'force-dynamic';

type StoreRow = {
  id: string;
  name: string;
  slug: string;
  about: string | null;
  area: string | null;
  logo_url: string | null;
  verified: boolean;
  demo: boolean;
  suspended: boolean;
  hours: string | null;
};

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await getSessionUser();
  const { slug: rawSlug } = await params;
  // Store names are Arabic, so slugs carry Arabic letters. Decode defensively:
  // some routers hand the segment over still percent-encoded.
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    slug = rawSlug;
  }
  const store = await one<StoreRow>(
    'select id, name, slug, about, area, logo_url, verified, demo, suspended, hours from stores where slug = $1 limit 1',
    [slug],
  );
  if (!store) notFound();

  const [items, reviews, stats] = await Promise.all([
    q<{ id: string; title: string; price: string; image_url: string | null; condition: string | null; category: string | null }>(
      `select id, title, price, image_url, condition, category from listings
        where store_id = $1 and status = 'active' and for_sale order by featured desc, created_at desc limit 24`,
      [store.id],
    ),
    q<{ id: string; rating: number; body: string | null; created_at: string; customer: string | null }>(
      `select r.id, r.rating, r.body, r.created_at, u.name as customer
         from store_reviews r left join users u on u.id = r.customer_id
        where r.store_id = $1 order by r.created_at desc limit 20`,
      [store.id],
    ),
    one<{ avg: string | null; n: string }>(
      'select round(avg(rating)::numeric, 1)::text as avg, count(*)::text as n from store_reviews where store_id = $1',
      [store.id],
    ),
  ]);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 16, paddingBottom: 30 }}>
        <div className="card row" style={{ gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="thumb thumb--lg" src={store.logo_url ?? '/img/shop.jpg'} alt="" />
          <div className="grow stack" style={{ gap: 4 }}>
            <div className="row wrap" style={{ gap: 6 }}>
              <h1 className="h3">{store.name}</h1>
              {store.verified && <span className="badge badge--ok">موثّق</span>}
              {store.suspended && <span className="badge badge--danger">موقوف من إدارة المنصة</span>}
              {store.demo && <span className="badge badge--muted">بيانات تجريبية</span>}
            </div>
            <span className="small dim">{store.area ?? 'أسيوط'}</span>
            <span className="small dim">
              {stats?.avg ? `★ ${stats.avg} من ${stats.n} تقييم` : 'لسه مفيش تقييمات'}
            </span>
            {store.about && <p className="small muted" style={{ marginTop: 4 }}>{store.about}</p>}
            <div style={{ marginTop: 6 }}>
              <ReportButton targetType="store" targetId={store.id} />
            </div>
          </div>
        </div>

        {store.hours && store.hours.trim() !== '' && (
          <div className="card stack" style={{ gap: 4, marginBottom: 14 }}>
            <b className="small">مواعيد العمل</b>
            {store.hours
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => (
                <span key={line} className="small dim">{line}</span>
              ))}
          </div>
        )}

        {store.suspended && (
          <div className="note note--err small" style={{ marginBottom: 14 }}>
            المتجر ده موقوف من إدارة المنصة، فإعلاناته مش ظاهرة في السوق.
          </div>
        )}

        <section className="sect" style={{ paddingTop: 0 }}>
          <div className="sect-head">
            <h2 className="h2">المعروض</h2>
            <span className="tiny dim">{items.length} جهاز</span>
          </div>
          <div className="grid g4">
            {items.map((l) => (
              <Link key={l.id} href={`/market/${l.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="photo photo--1x1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image_url ?? '/img/listing-phone.jpg'} alt={l.title} />
                </div>
                <div className="stack" style={{ gap: 4, padding: 12 }}>
                  <b className="small">{l.title}</b>
                  <span className="tiny dim">{categoryLabel(l.category)} · {l.condition ?? '—'}</span>
                  <b className="num">{egp(l.price)}</b>
                </div>
              </Link>
            ))}
          </div>
          {items.length === 0 && <div className="empty">المتجر لسه مضافش أجهزة.</div>}
        </section>

        <section className="sect">
          <div className="sect-head">
            <h2 className="h2">تقييمات العملاء</h2>
          </div>
          <div className="list">
            {reviews.map((r) => (
              <div key={r.id} className="card stack" style={{ gap: 4 }}>
                <div className="row between">
                  <b className="small">{r.customer ?? 'عميل'}</b>
                  <span className="badge badge--warn">{'★'.repeat(r.rating)}</span>
                </div>
                {r.body && <span className="small muted">{r.body}</span>}
                <span className="tiny dim">{day(r.created_at)}</span>
              </div>
            ))}
          </div>
          {reviews.length === 0 && <div className="empty">أول تقييم هيظهر هنا بعد أول عملية.</div>}
        </section>
      </main>
      <Footer />
    </>
  );
}
