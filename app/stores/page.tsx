import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconPin, IconStar } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { CATEGORIES, PLATFORM_ROLE } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المتاجر — صلّحلي' };

type StoreRow = {
  id: string;
  name: string;
  slug: string;
  about: string | null;
  area: string | null;
  logo_url: string | null;
  verified: boolean;
  demo: boolean;
  listings: string;
  rating: string | null;
  reviews: string;
  cats: string | null;
};

export default async function StoresPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const term = (sp.q ?? '').trim().slice(0, 60);
  const cat = CATEGORIES.some((c) => c.key === sp.cat) ? sp.cat! : '';

  const args: unknown[] = [];
  const where: string[] = ['s.suspended = false'];
  if (term) {
    args.push(`%${term}%`);
    where.push(`(s.name ilike $${args.length} or coalesce(s.about,'') ilike $${args.length})`);
  }
  if (cat) {
    args.push(cat);
    where.push(`exists (select 1 from listings l2 where l2.store_id = s.id and l2.category = $${args.length})`);
  }

  let stores: StoreRow[] = [];
  try {
    stores = await q<StoreRow>(
      `select s.id, s.name, s.slug, s.about, s.area, s.logo_url, s.verified, s.demo,
              (select count(*)::text from listings l where l.store_id = s.id and l.status = 'active' and l.for_sale) as listings,
              (select round(avg(r.rating)::numeric, 1)::text from store_reviews r where r.store_id = s.id) as rating,
              (select count(*)::text from store_reviews r where r.store_id = s.id) as reviews,
              (select string_agg(distinct coalesce(l3.category,''), ',') from listings l3 where l3.store_id = s.id) as cats
         from stores s
        where ${where.join(' and ')}
        order by s.verified desc, s.created_at`,
      args,
    );
  } catch {
    stores = [];
  }

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 4, marginBottom: 12 }}>
          <h1 className="h2">المتاجر</h1>
          <p className="muted small">{PLATFORM_ROLE}</p>
        </div>

        <form className="row" action="/stores" style={{ gap: 8, marginBottom: 10 }}>
          {cat && <input type="hidden" name="cat" value={cat} />}
          <input className="input" type="search" name="q" defaultValue={term} placeholder="دور على متجر" aria-label="ابحث عن متجر" />
          <button className="btn btn--sm" type="submit">بحث</button>
        </form>

        <div className="pill-row pill-row--wrap" style={{ marginBottom: 12 }}>
          <Link href="/stores" className={`chip${cat ? '' : ' chip--on'}`}>كل المتاجر</Link>
          {CATEGORIES.slice(0, 4).map((c) => (
            <Link key={c.key} href={`/stores?cat=${c.key}`} className={`chip${cat === c.key ? ' chip--on' : ''}`}>{c.label}</Link>
          ))}
        </div>

        <p className="small dim" style={{ marginBottom: 10 }}>
          <b className="num">{stores.length}</b> متجر متاح في أسيوط
        </p>

        <div className="list">
          {stores.map((s) => (
            <Link key={s.id} href={`/stores/${s.slug}`} className="item item--link" style={{ alignItems: 'flex-start' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb thumb--lg" src={s.logo_url ?? '/img/shop.jpg'} alt="" />
              <div className="grow stack" style={{ gap: 3 }}>
                <div className="row wrap" style={{ gap: 6 }}>
                  <b>{s.name}</b>
                  {s.verified && <span className="badge badge--ok">موثّق</span>}
                  {s.demo && <span className="badge badge--muted">بيانات تجريبية</span>}
                </div>
                <span className="tiny dim row" style={{ gap: 4 }}>
                  <IconPin size={12} /> {s.area ?? 'أسيوط'} · {s.listings} جهاز معروض
                </span>
                <span className="tiny dim row" style={{ gap: 4 }}>
                  <IconStar size={11} className="on" />
                  {s.rating ? `${s.rating} من ${s.reviews} تقييم` : 'لسه مفيش تقييمات'}
                </span>
              </div>
              <span className="dim" aria-hidden="true">›</span>
            </Link>
          ))}
        </div>
        {stores.length === 0 && <div className="empty">مفيش متجر مطابق. جرّب بحث تاني.</div>}

        <div className="card stack" style={{ gap: 8, marginTop: 16 }}>
          <b className="small">عندك متجر؟</b>
          <p className="small muted">سجّل متجرك على المنصة وابدأ بيع. الحساب بيبقى تاجر أو عميل، وكل واحد له لوحته.</p>
          <Link className="btn btn--sm" href="/register" style={{ alignSelf: 'flex-start' }}>سجل متجرك</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
