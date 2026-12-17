import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { FAQ, POLICY_DRAFT_NOTE, TERMS_ROWS } from '@/lib/demo';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المساعدة والقوانين — صلّحلي' };

const TABS = [
  { key: 'faq', label: 'الأسئلة الشائعة' },
  { key: 'terms', label: 'الشروط' },
  { key: 'privacy', label: 'الخصوصية' },
];

const PRIVACY = [
  { t: 'إيه اللي بنجمعه', b: 'الاسم، رقم الموبايل، الإيميل لو سجلت بيه، وبيانات الطلبات.' },
  { t: 'ليه بنجمعه', b: 'عشان نربط الطلب بحسابك، والفني يوصلك، والتاجر يعرف يبعت.' },
  { t: 'مين بيشوفه', b: 'الفني المسؤول عن طلبك أو التاجر اللي بتشتري منه، وإدارة المنصة للدعم.' },
  { t: 'التوثيق والمستندات', b: 'في النسخة التجريبية مفيش صور بطاقات أو سيلفي بتترفع أو بتتخزن.' },
];

export default async function HelpPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'faq';

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 12 }}>المساعدة والقوانين</h1>

        <div className="seg" style={{ marginBottom: 14 }}>
          {TABS.map((t) => (
            <Link key={t.key} href={`/help?tab=${t.key}`} aria-current={tab === t.key ? 'page' : undefined}>{t.label}</Link>
          ))}
        </div>

        {tab === 'faq' && (
          <div className="stack" style={{ gap: 10 }}>
            {FAQ.map((f) => (
              <details key={f.q} className="card">
                <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>{f.q}</summary>
                <p className="small muted" style={{ marginTop: 8 }}>{f.a}</p>
              </details>
            ))}
          </div>
        )}

        {tab === 'terms' && (
          <div className="stack" style={{ gap: 10 }}>
            <span className="tiny dim">آخر تحديث للعرض: 16 ديسمبر 2026</span>
            {TERMS_ROWS.map((r) => (
              <div key={r.t} className="card stack" style={{ gap: 4 }}>
                <b className="small">{r.t}</b>
                <span className="small muted">{r.b}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'privacy' && (
          <div className="stack" style={{ gap: 10 }}>
            {PRIVACY.map((r) => (
              <div key={r.t} className="card stack" style={{ gap: 4 }}>
                <b className="small">{r.t}</b>
                <span className="small muted">{r.b}</span>
              </div>
            ))}
          </div>
        )}

        <div className="note small" style={{ marginTop: 14 }}>{POLICY_DRAFT_NOTE}</div>

        <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
          <Link className="btn btn--ghost btn--sm" href="/support">الدعم والمساعدة</Link>
          <Link className="btn btn--ghost btn--sm" href="/warranty">الضمان والاسترجاع</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
