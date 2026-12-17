import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconDevice, IconGrid } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q, one } from '@/lib/db';
import { CATEGORIES } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'أقسام المول — صلّحلي' };

type CountRow = { category: string | null; n: string };

export default async function CategoriesPage() {
  const user = await getSessionUser();
  let counts: CountRow[] = [];
  let stores = 0;
  try {
    counts = await q<CountRow>(
      `select category, count(*)::text as n from listings
        where status = 'active' and for_sale group by category`,
    );
    const s = await one<{ n: string }>('select count(*)::text as n from stores where suspended = false');
    stores = Number(s?.n ?? 0);
  } catch {
    counts = [];
  }

  const byCat = new Map(counts.map((c) => [c.category ?? '', Number(c.n)]));
  const total = counts.reduce((sum, c) => sum + Number(c.n), 0);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 16, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 4, marginBottom: 14 }}>
          <h1 className="h2">تصنيفات المول</h1>
          <span className="small dim">
            مول أسيوط للأجهزة والإلكترونيات · {CATEGORIES.length} تصنيفات · {total} منتج · {stores} متجر
          </span>
        </div>

        <form className="row" action="/market" style={{ gap: 8, marginBottom: 16 }}>
          <input className="input" type="search" name="q" placeholder="دور في تصنيفات المول" aria-label="ابحث في الأقسام" />
          <button className="btn btn--sm" type="submit">بحث</button>
        </form>

        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <Link key={c.key} href={`/market?cat=${c.key}`} className="cat-tile">
              <span className="row" style={{ gap: 6, color: 'var(--violet)' }}><IconDevice size={18} /></span>
              <b>{c.label}</b>
              <span>{byCat.get(c.key) ?? 0} منتج</span>
            </Link>
          ))}
          <Link href="/market" className="cat-tile" style={{ background: 'var(--violet-wash)', borderColor: 'var(--violet)' }}>
            <span className="row" style={{ gap: 6, color: 'var(--violet)' }}><IconGrid size={18} /></span>
            <b>كل التصنيفات</b>
            <span>{total} منتج</span>
          </Link>
        </div>

        <div className="note small" style={{ marginTop: 16 }}>
          كل المتاجر والأجهزة اللي في الصفحة دي بيانات تجريبية للعرض، مش مخزون حقيقي ولا أسعار نهائية.
        </div>

        <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
          <Link className="btn" href="/market">اتفرج على السوق</Link>
          <Link className="btn btn--ghost" href="/stores">كل المتاجر</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
