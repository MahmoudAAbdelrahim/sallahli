import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { marketOpen } from '@/lib/admin';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';
import { CATEGORIES, categoryLabel } from '@/lib/market';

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
  category: string | null;
  store_name: string | null;
  store_slug: string | null;
  store_demo: boolean | null;
  rating: string | null;
};

const FILTERS = [{ key: 'all', label: 'الكل' }, ...CATEGORIES.map((c) => ({ key: c.key, label: c.label })), { key: 'parts', label: 'قطع غيار' }];

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; store?: string; q?: string }>;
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
  const cat = FILTERS.some((f) => f.key === sp.cat) ? sp.cat! : 'all';
  const storeSlug = (sp.store ?? '').slice(0, 60);
  const term = (sp.q ?? '').trim().slice(0, 60);

  const where: string[] = ["l.status = 'active'", 'l.for_sale = true'];
  const args: unknown[] = [];
  if (cat === 'parts') where.push("l.category = 'parts'");
  else if (cat !== 'all') {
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

  let rows: Row[] = [];
  try {
    rows = await q<Row>(
      `select l.id, l.title, l.price, l.condition, l.area, l.image_url, l.verified, l.category,
              s.name as store_name, s.slug as store_slug, s.demo as store_demo,
              (select round(avg(r.rating)::numeric, 1)::text from store_reviews r where r.store_id = s.id) as rating
         from listings l
         left join stores s on s.id = l.store_id
        where ${where.join(' and ')}
        order by l.featured desc, l.created_at desc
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
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 12 }}>
          <span className="eyebrow">مول صلّحلي</span>
          <h1 className="h2">كل الأجهزة الإلكترونية في مكان واحد</h1>
          <p className="muted small">موبايلات، لابتوبات، تابلت، سماعات، ساعات، شاشات وأجهزة منزلية من متاجر مختلفة.</p>
        </div>

        <form className="row wrap" action="/market" style={{ gap: 8, marginBottom: 12 }}>
          {cat !== 'all' && <input type="hidden" name="cat" value={cat} />}
          {storeSlug && <input type="hidden" name="store" value={storeSlug} />}
          <input className="input" type="search" name="q" defaultValue={term} placeholder="ابحث باسم الجهاز" aria-label="ابحث في السوق" />
          <button className="btn btn--sm" type="submit">بحث</button>
          <Link className="btn btn--sm btn--ghost" href="/compare">قارن جهازين</Link>
        </form>

        <div className="pill-row pill-row--wrap" style={{ marginBottom: 14 }}>
          {FILTERS.map((f) => (
            <Link key={f.key} href={qs({ cat: f.key === 'all' ? '' : f.key })} className={`chip${cat === f.key ? ' chip--on' : ''}`}>
              {f.label}
            </Link>
          ))}
        </div>

        {storeSlug && (
          <div className="note note--info small row between" style={{ marginBottom: 12 }}>
            <span>بتشوف معروض متجر واحد بس.</span>
            <Link className="link small" href={qs({ store: '' })}>شوف كل المتاجر</Link>
          </div>
        )}

        <div className="grid g4">
          {rows.map((l) => (
            <Link key={l.id} href={`/market/${l.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="photo photo--1x1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image_url ?? '/img/listing-phone.jpg'} alt={l.title} />
                {l.verified && <span className="photo-tag">موثّق</span>}
              </div>
              <div className="stack" style={{ gap: 4, padding: 12 }}>
                <b className="small">{l.title}</b>
                <span className="tiny dim">
                  {categoryLabel(l.category)} · {l.condition ?? 'حالة غير محددة'}
                </span>
                <div className="row between">
                  <b className="num">{egp(l.price)}</b>
                  {l.rating && <span className="tiny dim">★ {l.rating}</span>}
                </div>
                {l.store_name && (
                  <span className="tiny dim">
                    {l.store_name}
                    {l.store_demo ? ' · بيانات تجريبية' : ''}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
        {rows.length === 0 && <div className="empty">مفيش حاجة مطابقة للفلتر ده. جرّب قسم تاني أو ابحث باسم تاني.</div>}
      </main>
      <Footer />
    </>
  );
}
