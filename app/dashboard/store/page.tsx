import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp } from '@/lib/format';
import { categoryLabel } from '@/lib/market';
import StoreHoursForm from '@/components/StoreHoursForm';
import StoreListingForm from '@/components/StoreListingForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'متجري — صلّحلي' };

export default async function StoreAdminPage() {
  const user = await requireUser('workshop');
  const store = await one<{
    id: string;
    name: string;
    slug: string;
    about: string | null;
    area: string | null;
    verified: boolean;
    hours: string | null;
  }>('select id, name, slug, about, area, verified, hours from stores where owner_id = $1 limit 1', [user.id]);

  if (!store) {
    return (
      <div className="stack" style={{ gap: 12, paddingTop: 16 }}>
        <h1 className="h2">متجري</h1>
        <div className="empty">مفيش متجر مربوط بحسابك.</div>
      </div>
    );
  }

  const items = await q<{ id: string; title: string; price: string; category: string | null; status: string }>(
    'select id, title, price, category, status from listings where store_id = $1 order by created_at desc limit 40',
    [store.id],
  );
  const rating = await one<{ avg: string | null; n: string }>(
    'select round(avg(rating)::numeric,1)::text as avg, count(*)::text as n from store_reviews where store_id = $1',
    [store.id],
  );

  return (
    <div className="stack" style={{ gap: 14, paddingTop: 16, paddingBottom: 20 }}>
      <div className="row between wrap" style={{ gap: 8 }}>
        <div className="stack" style={{ gap: 2 }}>
          <h1 className="h2">{store.name}</h1>
          <span className="small dim">
            {store.area ?? 'أسيوط'} · {rating?.avg ? `★ ${rating.avg} من ${rating.n} تقييم` : 'لسه مفيش تقييمات'}
          </span>
        </div>
        <Link className="btn btn--ghost btn--sm" href={`/stores/${store.slug}`}>شوف صفحة المتجر</Link>
      </div>

      <StoreHoursForm hours={store.hours ?? ''} />

      <StoreListingForm />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll-x">
          <table className="table">
            <thead>
              <tr>
                <th>الجهاز</th>
                <th>النوع</th>
                <th>السعر</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => (
                <tr key={l.id}>
                  <td>{l.title}</td>
                  <td>{categoryLabel(l.category)}</td>
                  <td className="num">{egp(l.price)}</td>
                  <td>
                    <span className={`badge ${l.status === 'active' ? 'badge--ok' : 'badge--muted'}`}>
                      {l.status === 'active' ? 'معروض' : l.status === 'sold' ? 'اتباع' : 'مراجعة'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {items.length === 0 && <div className="empty">مفيش أجهزة في متجرك لسه.</div>}
      </div>
    </div>
  );
}
