import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconSearch, IconStar } from '@/components/Icons';
import { marketOpen } from '@/lib/admin';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';
import { CATEGORIES, categoryLabel, type Specs } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'السوق — صلّحلي' };

type Row = {
  id: string;
  title: string;
  price: string;
  condition: string | null;
  area: string | null;
  image_url: string | null;
  verified: boolean;
  featured: boolean;
  category: string | null;
  specs: Specs | null;
  store_name: string | null;
  store_slug: string | null;
  store_demo: boolean | null;
  rating: string | null;
  reviews: string | null;
};

const CATS = [{ key: 'all', label: 'الكل' }, ...CATEGORIES.map((c) => ({ key: c.key as string, label: c.label }))];

const PRICES = [
  { key: '', label: 'أي سعر' },
  { key: 'under2000', label: 'أقل من 2,000' },
  { key: '2000to3000', label: '2,000 – 3,000' },
  { key: 'over3000', label: 'أكثر من 3,000' },
];

const SORTS = [
  { key: 'new', label: 'الأحدث أولاً' },
  { key: 'cheap', label: 'الأرخص' },
  { key: 'expensive', label: 'الأغلى' },
  { key: 'rated', label: 'الأعلى تقييم' },
];

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; store?: string; q?: string; price?: string; sort?: string }>;
}) {
  const user = await getSessionUser();
  const sp = await searchParams;
  if (!(await marketOpen())) {
    return (
      <>
        <TopBar user={user} />
        <main className="shell" style={{ paddingTop: 24, paddingBottom: 40 }}>
          <div className="card stack" style={{ gap: 10 }}>
            <span className="eyebrow">السوق</span>
            <h1 className="h2">السوق مقفول مؤقتًا</h1>
            <p className="muted small">
              إدارة المنصة قفلت السوق دلوقتي. الإعلانات والشراء والشات على الإعلانات واقفين لحد ما يترجع يفتح.
            </p>
            <Link className="btn btn--ghost btn--sm" href="/" style={{ alignSelf: 'flex-start' }}>رجوع للرئيسية</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const cat = CATS.some((f) => f.key === sp.cat) ? sp.cat! : 'all';
  const storeSlug = (sp.store ?? '').slice(0, 60);
  const term = (sp.q ?? '').trim().slice(0, 60);
  const price = PRICES.some((p) => p.key === sp.price) ? sp.price! : '';
  const sort = SORTS.some((s) => s.key === sp.sort) ? sp.sort! : 'new';

  const where: string[] = ["l.status = 'active'", 'l.for_sale = true'];
  const args: unknown[] = [];
  if (cat !== 'all') {
    args.push(cat);
    where.push(`l.category = $${args.length}`);
  }
  if (storeSlug) {
    args.push(storeSlug);
    where.push(`s.slug = $${args.length}`);
  }
  if (term) {
    args.push(`%${term}%`);
    where.push(`(l.title ilike $${args.length} or coalesce(l.description,'') ilike $${args.length})`);
  }
  if (price === 'under2000') where.push('l.price < 2000');
  if (price === '2000to3000') where.push('l.price between 2000 and 3000');
  if (price === 'over3000') where.push('l.price > 3000');

  const order =
    sort === 'cheap'
      ? 'l.price asc'
      : sort === 'expensive'
        ? 'l.price desc'
        : sort === 'rated'
          ? 'rating desc nulls last, l.created_at desc'
          : 'l.featured desc, l.created_at desc';

  let rows: Row[] = [];
  try {
    rows = await q<Row>(
      `select l.id, l.title, l.price, l.condition, l.area, l.image_url, l.verified, l.featured, l.category, l.specs,
              s.name as store_name, s.slug as store_slug, s.demo as store_demo,
              (select round(avg(r.rating)::numeric, 1)::text from store_reviews r where r.store_id = s.id) as rating,
              (select count(*)::text from store_reviews r where r.store_id = s.id) as reviews
         from listings l
         left join stores s on s.id = l.store_id
        where ${where.join(' and ')}
        order by ${order}
        limit 60`,
      args,
    );
  } catch {
    rows = [];
  }

  const qs = (patch: Record<string, string>) => {
    const params = new URLSearchParams();
    if (cat !== 'all') params.set('cat', cat);
    if (storeSlug) params.set('store', storeSlug);
    if (term) params.set('q', term);
    if (price) params.set('price', price);
    if (sort !== 'new') params.set('sort', sort);
    for (const [k, v] of Object.entries(patch)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const s = params.toString();
    return s ? `/market?${s}` : '/market';
  };

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 24 }}>
        <div className="row between" style={{ gap: 8, marginBottom: 10 }}>
          <h1 className="h2">السوق</h1>
          <Link className="link small" href="/categories">كل الأقسام</Link>
        </div>

        <form className="row" action="/market" style={{ gap: 8, marginBottom: 10 }}>
          {cat !== 'all' && <input type="hidden" name="cat" value={cat} />}
          {storeSlug && <input type="hidden" name="store" value={storeSlug} />}
          {price && <input type="hidden" name="price" value={price} />}
          {sort !== 'new' && <input type="hidden" name="sort" value={sort} />}
          <input className="input" type="search" name="q" defaultValue={term} placeholder="دور على متجر أو منتج" aria-label="ابحث في السوق" />
          <button className="btn btn--sm" type="submit" aria-label="بحث"><IconSearch size={16} /></button>
        </form>

        <div className="pill-row pill-row--wrap" style={{ marginBottom: 8 }}>
          {CATS.map((f) => (
            <Link key={f.key} href={qs({ cat: f.key === 'all' ? '' : f.key })} className={`chip${cat === f.key ? ' chip--on' : ''}`}>
              {f.label}
            </Link>
          ))}
        </div>

        <div className="pill-row pill-row--wrap" style={{ marginBottom: 12 }}>
          {PRICES.map((p) => (
            <Link key={p.key || 'any'} href={qs({ price: p.key })} className={`chip${price === p.key ? ' chip--on' : ''}`}>
              {p.label}
            </Link>
          ))}
        </div>

        <div className="row between wrap" style={{ gap: 8, marginBottom: 12 }}>
          <span className="small dim"><b className="num">{rows.length}</b> نتيجة</span>
          <div className="row wrap" style={{ gap: 6 }}>
            {SORTS.map((s) => (
              <Link key={s.key} href={qs({ sort: s.key === 'new' ? '' : s.key })} className={`chip${sort === s.key ? ' chip--on' : ''}`}>
                {s.label}
              </Link>
            ))}
          </div>
        </div>

        {storeSlug && (
          <div className="note note--info small row between" style={{ marginBottom: 12 }}>
            <span>بتشوف معروض متجر واحد بس.</span>
            <Link className="link small" href={qs({ store: '' })}>شوف كل المتاجر</Link>
          </div>
        )}

        <div className="grid g4">
          {rows.map((l) => {
            const battery = l.specs?.battery;
            return (
              <Link key={l.id} href={`/market/${l.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="photo photo--1x1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image_url ?? '/img/listing-phone.jpg'} alt={l.title} />
                  {l.verified && <span className="photo-tag">موثّق</span>}
                </div>
                <div className="stack" style={{ gap: 4, padding: 12 }}>
                  <b className="small">{l.title}</b>
                  <span className="tiny dim">
                    {l.condition ?? categoryLabel(l.category)}
                    {battery ? ` · بطارية ${battery}` : ''}
                  </span>
                  <div className="row between">
                    <b className="num">{egp(l.price)}</b>
                    {l.rating && (
                      <span className="tiny dim row" style={{ gap: 3 }}>
                        <IconStar size={11} className="on" /> {l.rating} ({l.reviews})
                      </span>
                    )}
                  </div>
                  {l.store_name && (
                    <span className="tiny dim">
                      {l.store_name}
                      {l.store_demo ? ' · بيانات تجريبية' : ''}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
        {rows.length === 0 && <div className="empty">مفيش حاجة مطابقة للفلتر ده. جرّب قسم تاني أو ابحث باسم تاني.</div>}

        <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
          <Link className="btn btn--ghost btn--sm" href="/compare">قارن جهازين</Link>
          <Link className="btn btn--ghost btn--sm" href="/stores">المتاجر</Link>
          <Link className="btn btn--ghost btn--sm" href="/offers">العروض والكوبونات</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
