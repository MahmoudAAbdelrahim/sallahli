import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المفضلة — صلّحلي' };

type Row = {
  id: string;
  title: string;
  price: string;
  price_at_add: string;
  image_url: string | null;
  condition: string | null;
  store_name: string | null;
  store_slug: string | null;
};

export default async function FavoritesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const tab = sp.tab === 'stores' ? 'stores' : 'products';

  const rows = user
    ? await q<Row>(
        `select l.id, l.title, l.price, f.price_at_add, l.image_url, l.condition,
                s.name as store_name, s.slug as store_slug
           from favorites f
           join listings l on l.id = f.listing_id
           left join stores s on s.id = l.store_id
          where f.user_id = $1
          order by f.created_at desc limit 40`,
        [user.id],
      ).catch(() => [])
    : [];

  const drops = rows.filter((r) => Number(r.price) < Number(r.price_at_add)).length;
  const storeMap = new Map<string, { name: string; slug: string }>();
  for (const r of rows) {
    if (r.store_slug && r.store_name) storeMap.set(r.store_slug, { name: r.store_name, slug: r.store_slug });
  }

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 4 }}>المفضلة</h1>
        <p className="small dim" style={{ marginBottom: 12 }}>
          {rows.length} منتج · {storeMap.size} متجر
        </p>

        <div className="seg" style={{ marginBottom: 12 }}>
          <Link href="/favorites" aria-current={tab === 'products' ? 'page' : undefined}>المنتجات ({rows.length})</Link>
          <Link href="/favorites?tab=stores" aria-current={tab === 'stores' ? 'page' : undefined}>المتاجر ({storeMap.size})</Link>
        </div>

        {!user && (
          <div className="card stack" style={{ gap: 10 }}>
            <b>محتاج تدخل الأول</b>
            <p className="small muted">المفضلة بتتخزن في حسابك.</p>
            <Link className="btn btn--sm" href="/login?next=/favorites" style={{ alignSelf: 'flex-start' }}>دخول</Link>
          </div>
        )}

        {user && drops > 0 && (
          <div className="note note--info small" style={{ marginBottom: 12 }}>
            {drops} منتجات في المفضلة سعرها انخفض عن أول ما ضفتها
          </div>
        )}

        {user && tab === 'products' && (
          <div className="grid g4">
            {rows.map((r) => {
              const now = Number(r.price);
              const before = Number(r.price_at_add);
              const diff = before - now;
              return (
                <Link key={r.id} href={`/market/${r.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div className="photo photo--1x1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.image_url ?? '/img/listing-phone.jpg'} alt={r.title} />
                    {diff > 0 && <span className="photo-tag">انخفض {egp(diff)}</span>}
                  </div>
                  <div className="stack" style={{ gap: 3, padding: 12 }}>
                    <b className="small">{r.title}</b>
                    <span className="tiny dim">{r.store_name ?? 'متجر'} · {r.condition ?? '—'}</span>
                    <div className="row between">
                      <b className="num">{egp(now)}</b>
                      {diff !== 0 && <span className="tiny dim num" style={{ textDecoration: 'line-through' }}>{egp(before)}</span>}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        {user && tab === 'products' && rows.length === 0 && (
          <div className="empty">لسه مفيش منتجات في المفضلة. اضغط القلب على أي جهاز.</div>
        )}

        {user && tab === 'stores' && (
          <div className="list">
            {[...storeMap.values()].map((s) => (
              <Link key={s.slug} href={`/stores/${s.slug}`} className="item item--link">
                <span className="grow"><b className="small">{s.name}</b></span>
                <span className="dim" aria-hidden="true">›</span>
              </Link>
            ))}
            {storeMap.size === 0 && <div className="empty">مفيش متاجر في المفضلة.</div>}
          </div>
        )}

        <div className="note small" style={{ marginTop: 14 }}>
          الأسعار اللي بتتقارن هنا هي سعر المنتج أول ما ضفته مقابل سعره الحالي على المنصة.
        </div>
      </main>
      <Footer />
    </>
  );
}
