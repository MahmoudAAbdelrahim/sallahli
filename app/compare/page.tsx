import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { categoryLabel, SPEC_FIELDS, type Specs } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'مقارنة الأجهزة — صلّحلي' };

type Option = { key: string; label: string; category: string | null; specs: Specs; price: string | null; href: string | null; demo: boolean };

async function loadOptions(): Promise<Option[]> {
  const [listings, catalog] = await Promise.all([
    q<{ id: string; title: string; category: string | null; specs: Specs | null; price: string }>(
      "select id, title, category, specs, price from listings where status = 'active' and for_sale order by created_at desc limit 80",
    ),
    q<{ id: string; label: string; category: string; specs: Specs | null }>(
      'select id, label, category, specs from device_catalog order by created_at limit 40',
    ),
  ]);
  return [
    ...listings.map((l) => ({
      key: l.id,
      label: l.title,
      category: l.category,
      specs: l.specs ?? {},
      price: l.price,
      href: `/market/${l.id}`,
      demo: l.title.includes('بيانات تجريبية'),
    })),
    ...catalog.map((c) => ({
      key: `c-${c.id}`,
      label: c.label,
      category: c.category,
      specs: c.specs ?? {},
      price: null,
      href: null,
      demo: true,
    })),
  ];
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const options = await loadOptions();
  // Default demo pair: a phone that is for sale against a catalog phone that is not,
  // so the first view shows two comparable devices with full specs.
  const forSalePhones = options.filter((o) => o.href && o.category === 'phones' && Object.keys(o.specs).length >= 3);
  const notForSalePhones = options.filter((o) => !o.href && o.category === 'phones');
  const a = options.find((o) => o.key === sp.a) ?? forSalePhones[0] ?? options[0] ?? null;
  const b =
    options.find((o) => o.key === sp.b) ??
    notForSalePhones.find((o) => o.key !== a?.key) ??
    options.find((o) => o.key !== a?.key) ??
    null;

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 14 }}>
          <span className="eyebrow">مقارنة</span>
          <h1 className="h2">قارن جهازك القديم بالجديد</h1>
          <p className="muted small">
            الجهاز الأول هو اللي معاك دلوقتي، والتاني هو اللي بتفكر تشتريه. اختار أي جهازين من المتاجر، أو من العيّنات
            اللي مش معروضة للبيع، وشوف الفرق صف صف.
          </p>
        </div>

        <form className="card form-grid" action="/compare" method="get">
          <div className="grid g2">
            <label className="field">
              <span className="label">جهازك القديم</span>
              <select className="select" name="a" defaultValue={a?.key ?? ''}>
                <option value="">اختار جهاز</option>
                {options.map((o) => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="label">الجهاز الجديد</span>
              <select className="select" name="b" defaultValue={b?.key ?? ''}>
                <option value="">اختار جهاز</option>
                {options.map((o) => (
                  <option key={o.key} value={o.key}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn" type="submit">قارن</button>
            {a && b && (
              <Link className="btn btn--ghost btn--sm" href={`/compare?a=${b.key}&b=${a.key}`}>بدّل الجهازين</Link>
            )}
            {a?.href && <Link className="btn btn--ghost btn--sm" href={a.href}>صفحة الجهاز القديم</Link>}
            {b?.href && <Link className="btn btn--ghost btn--sm" href={b.href}>صفحة الجهاز الجديد</Link>}
          </div>
        </form>

        {a && b ? (
          <div className="card" style={{ marginTop: 16, padding: 0, overflow: 'hidden' }}>
            <div className="scroll-x">
              <table className="table compare-table">
                <thead>
                  <tr>
                    <th>المواصفة</th>
                    <th>
                      <span className="tiny dim">جهازك القديم</span>
                      <br />
                      {a.label}
                      <div className="tiny dim">{categoryLabel(a.category)}{a.demo ? ' · بيانات تجريبية' : ''}</div>
                    </th>
                    <th>
                      <span className="tiny dim">الجهاز الجديد</span>
                      <br />
                      {b.label}
                      <div className="tiny dim">{categoryLabel(b.category)}{b.demo ? ' · بيانات تجريبية' : ''}</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SPEC_FIELDS.map((f) => {
                    const va = a.specs[f.key] ?? '—';
                    const vb = b.specs[f.key] ?? '—';
                    return (
                      <tr key={f.key}>
                        <th>{f.label}</th>
                        <td className={va === vb ? '' : 'diff'}>{va}</td>
                        <td className={va === vb ? '' : 'diff'}>{vb}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="empty" style={{ marginTop: 16 }}>اختار جهازين من القايمة فوق واضغط «قارن».</div>
        )}

        <div className="note note--info small" style={{ marginTop: 16 }}>
          المواصفات اللي مكتوب عليها «بيانات تجريبية» عيّنات للعرض بس. مواصفات الأجهزة الحقيقية بيدخلها المتجر من لوحة التحكم،
          والمقارنة بتقرأها من نفس المكان. المقارنة الافتراضية فوق بين جهاز معروض للبيع وجهاز في الكتالوج مش معروض، والاتنين
          بيانات تجريبية.
        </div>
      </main>
      <Footer />
    </>
  );
}
