import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'السوق — صلّحلي' };

type ListingRow = {
  id: string;
  title: string;
  kind: string;
  price: string;
  area: string | null;
  condition: string | null;
  seller: string | null;
  image_url: string | null;
  verified: boolean;
};

const GROUPS = [
  { key: 'all', label: 'الكل' },
  { key: 'phones', label: 'موبايلات' },
  { key: 'laptops', label: 'لابتوبات' },
  { key: 'tablets', label: 'تابلت' },
  { key: 'parts', label: 'قطع غيار' },
  { key: 'accessories', label: 'إكسسوارات' },
];

export default async function MarketPage({ searchParams }: { searchParams: Promise<{ g?: string }> }) {
  const user = await getSessionUser();
  const { g } = await searchParams;
  const group = GROUPS.some((x) => x.key === g) ? g! : 'all';

  const rows = await q<ListingRow>(
    group === 'all'
      ? 'select * from listings order by featured desc, created_at desc'
      : 'select * from listings where "group" = $1 order by featured desc, created_at desc',
    group === 'all' ? [] : [group],
  );

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 14 }}>
          <span className="eyebrow">السوق</span>
          <h1 className="h2">أجهزة وقطع غيار</h1>
          <p className="muted small">كل حاجة من صلّحلي: أجهزة مستعملة متفحصة وقطع غيار بأصلها.</p>
        </div>
        <div className="pill-row" style={{ marginBottom: 14 }}>
          {GROUPS.map((x) => (
            <Link key={x.key} href={x.key === 'all' ? '/market' : `/market?g=${x.key}`} className={`chip${group === x.key ? ' chip--on' : ''}`}>
              {x.label}
            </Link>
          ))}
        </div>
        <div className="grid g4">
          {rows.map((l) => (
            <div key={l.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="photo photo--1x1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image_url ?? '/img/listing-phone.jpg'} alt={l.title} />
                {l.verified && <span className="photo-tag">موثّق</span>}
              </div>
              <div className="stack" style={{ gap: 4, padding: 12 }}>
                <b className="small">{l.title}</b>
                <span className="tiny dim">{l.condition} · {l.area}</span>
                <div className="row between">
                  <b className="num">{egp(l.price)}</b>
                  <span className="tiny dim">{l.seller}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {rows.length === 0 && <div className="empty">مفيش معروض في القسم ده دلوقتي.</div>}
      </main>
      <Footer />
    </>
  );
}
