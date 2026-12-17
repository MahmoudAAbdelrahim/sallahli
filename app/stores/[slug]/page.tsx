import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import FollowButton from '@/components/FollowButton';
import RatingBars from '@/components/RatingBars';
import ReportButton from '@/components/ReportButton';
import TopBar from '@/components/TopBar';
import { IconChat, IconClock, IconPin, IconStar } from '@/components/Icons';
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

const TABS = [
  { key: 'products', label: 'المنتجات' },
  { key: 'reviews', label: 'التقييمات' },
  { key: 'about', label: 'عن المتجر' },
];

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getSessionUser();
  const { slug: rawSlug } = await params;
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'products';
  // Store names are Arabic, so slugs carry Arabic letters. Decode defensively.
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

  const [items, reviews, dist, stats] = await Promise.all([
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
    q<{ rating: number; n: string }>(
      'select rating, count(*)::text as n from store_reviews where store_id = $1 group by rating',
      [store.id],
    ),
    one<{ avg: string | null; n: string }>(
      'select round(avg(rating)::numeric, 1)::text as avg, count(*)::text as n from store_reviews where store_id = $1',
      [store.id],
    ),
  ]);

  const counts = [1, 2, 3, 4, 5].map((star) => Number(dist.find((d) => d.rating === star)?.n ?? 0));
  const firstListing = items[0]?.id;

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <div className="card stack" style={{ gap: 10, marginBottom: 12 }}>
          <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="thumb thumb--lg" src={store.logo_url ?? '/img/shop.jpg'} alt="" />
            <div className="grow stack" style={{ gap: 3 }}>
              <div className="row wrap" style={{ gap: 6 }}>
                <h1 className="h3">{store.name}</h1>
                {store.verified && <span className="badge badge--ok">موثّق</span>}
                {store.demo && <span className="badge badge--muted">بيانات تجريبية</span>}
                {store.suspended && <span className="badge badge--danger">موقوف</span>}
              </div>
              <span className="tiny dim row" style={{ gap: 4 }}><IconPin size={12} /> {store.area ?? 'أسيوط'}</span>
              <span className="tiny dim row" style={{ gap: 4 }}>
                <IconStar size={11} className="on" />
                {stats?.avg ? `${stats.avg} من ${stats.n} تقييم` : 'لسه مفيش تقييمات'}
              </span>
            </div>
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            {firstListing ? (
              <Link className="btn btn--sm grow" href={`/market/${firstListing}`}>
                <IconChat size={15} /> شات مع المتجر
              </Link>
            ) : (
              <span className="badge badge--muted">مفيش جهاز مفتوح للشات</span>
            )}
            <FollowButton storeSlug={store.slug} />
          </div>
          <span className="tiny dim">المتابعة هنا تجريبية وبتتخزن على الجهاز ده بس.</span>
        </div>

        <div className="seg" style={{ marginBottom: 12 }}>
          {TABS.map((t) => (
            <Link key={t.key} href={`/stores/${store.slug}?tab=${t.key}`} aria-current={tab === t.key ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </div>

        {store.suspended && (
          <div className="note note--err small" style={{ marginBottom: 12 }}>
            المتجر ده موقوف من إدارة المنصة، فإعلاناته مش ظاهرة في السوق.
          </div>
        )}

        {tab === 'products' && (
          <>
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
          </>
        )}

        {tab === 'reviews' && (
          <div className="stack" style={{ gap: 12 }}>
            <div className="card"><RatingBars average={stats?.avg ?? null} counts={counts} total={Number(stats?.n ?? 0)} /></div>
            <div className="list">
              {reviews.map((r) => (
                <div key={r.id} className="card review-card">
                  <div className="review-head">
                    <span className="review-avatar">{(r.customer ?? 'ع').slice(0, 1)}</span>
                    <div className="grow">
                      <b className="small">{r.customer ?? 'عميل'}</b>
                      <div className="tiny dim row" style={{ gap: 4 }}>
                        <span className="rate-stars" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} size={11} className={n <= r.rating ? 'on' : ''} />)}
                        </span>
                        <span>· {day(r.created_at)}</span>
                      </div>
                    </div>
                    <span className="badge badge--ok">شراء موثّق</span>
                  </div>
                  {r.body && <span className="small muted">{r.body}</span>}
                </div>
              ))}
            </div>
            {reviews.length === 0 && <div className="empty">أول تقييم هيظهر هنا بعد أول عملية.</div>}
          </div>
        )}

        {tab === 'about' && (
          <div className="stack" style={{ gap: 12 }}>
            <div className="card stack" style={{ gap: 6 }}>
              <b className="small">عن المتجر</b>
              <p className="small muted">{store.about ?? 'المتجر لسه مضافش وصف.'}</p>
              <span className="tiny dim row" style={{ gap: 4 }}><IconPin size={12} /> {store.area ?? 'أسيوط'}</span>
            </div>
            <div className="card stack" style={{ gap: 6 }}>
              <b className="small row" style={{ gap: 6 }}><IconClock size={14} /> مواعيد العمل</b>
              {store.hours && store.hours.trim() !== '' ? (
                store.hours.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => (
                  <span key={line} className="small dim">{line}</span>
                ))
              ) : (
                <span className="small dim">المتجر لسه ماحددش مواعيده.</span>
              )}
            </div>
            <div className="card row between">
              <span className="small dim">فيه حاجة غلط في المتجر؟</span>
              <ReportButton targetType="store" targetId={store.id} />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
