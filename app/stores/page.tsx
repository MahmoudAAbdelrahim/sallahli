import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { PLATFORM_ROLE } from '@/lib/market';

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
};

export default async function StoresPage() {
  const user = await getSessionUser();
  let stores: StoreRow[] = [];
  try {
    stores = await q<StoreRow>(
      `select s.id, s.name, s.slug, s.about, s.area, s.logo_url, s.verified, s.demo,
              (select count(*)::text from listings l where l.store_id = s.id and l.status = 'active' and l.for_sale) as listings,
              (select round(avg(r.rating)::numeric, 1)::text from store_reviews r where r.store_id = s.id) as rating,
              (select count(*)::text from store_reviews r where r.store_id = s.id) as reviews
         from stores s
        order by s.verified desc, s.created_at`,
    );
  } catch {
    stores = [];
  }

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">المتاجر</span>
          <h1 className="h2">المتاجر اللي بتبيع في صلّحلي</h1>
          <p className="muted small">{PLATFORM_ROLE}</p>
        </div>

        <div className="grid g2 grid-stack-sm">
          {stores.map((s) => (
            <Link key={s.id} href={`/stores/${s.slug}`} className="card row" style={{ gap: 12, alignItems: 'flex-start' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb thumb--lg" src={s.logo_url ?? '/img/shop.jpg'} alt="" />
              <div className="grow stack" style={{ gap: 4 }}>
                <div className="row wrap" style={{ gap: 6 }}>
                  <b>{s.name}</b>
                  {s.verified && <span className="badge badge--ok">موثّق</span>}
                  {s.demo && <span className="badge badge--muted">بيانات تجريبية</span>}
                </div>
                <span className="tiny dim">{s.area ?? 'أسيوط'} · {s.listings} جهاز معروض</span>
                <span className="tiny dim">{s.rating ? `★ ${s.rating} من ${s.reviews} تقييم` : 'لسه مفيش تقييمات'}</span>
                {s.about && <span className="small dim">{s.about}</span>}
              </div>
            </Link>
          ))}
        </div>
        {stores.length === 0 && <div className="empty">المتاجر بتتسجل دلوقتي.</div>}
      </main>
      <Footer />
    </>
  );
}
