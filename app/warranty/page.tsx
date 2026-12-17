import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconCheck, IconReturn, IconShield, IconAlert } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import {
  POLICY_DRAFT_NOTE,
  RETURN_DAYS,
  WARRANTY_COVERED,
  WARRANTY_DAYS,
  WARRANTY_NOT_COVERED,
} from '@/lib/demo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الضمان والاسترجاع — صلّحلي' };

const TABS = [
  { key: 'warranty', label: 'الضمان' },
  { key: 'return', label: 'الاسترجاع' },
  { key: 'cancel', label: 'الإلغاء' },
];

export default async function WarrantyPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'warranty';

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 12 }}>الاسترجاع والضمان</h1>

        <div className="seg" style={{ marginBottom: 14 }}>
          {TABS.map((t) => (
            <Link key={t.key} href={`/warranty?tab=${t.key}`} aria-current={tab === t.key ? 'page' : undefined}>{t.label}</Link>
          ))}
        </div>

        <div className="notice-card" style={{ marginBottom: 12 }}>
          <b className="row" style={{ gap: 8 }}><IconShield size={18} /> ضمان {WARRANTY_DAYS / 30} شهور على الأجهزة المستعملة</b>
          <p>بيتفعل تلقائي مع كل طلب، والاسترجاع خلال {RETURN_DAYS} يوم من الاستلام في النموذج التجريبي.</p>
        </div>

        {tab === 'warranty' && (
          <div className="stack" style={{ gap: 12 }}>
            <div className="card stack" style={{ gap: 8 }}>
              <b className="small">إيه اللي مغطى؟</b>
              {WARRANTY_COVERED.map((c) => (
                <span key={c} className="small row" style={{ gap: 6, color: 'var(--ok)' }}><IconCheck size={14} /> {c}</span>
              ))}
              <hr className="hr" />
              <b className="small">إيه اللي مش مغطى؟</b>
              {WARRANTY_NOT_COVERED.map((c) => (
                <span key={c} className="small row" style={{ gap: 6, color: 'var(--danger)' }}><IconAlert size={14} /> {c}</span>
              ))}
            </div>
            <div className="card stack" style={{ gap: 6 }}>
              <b className="small">إزاي بيتم الاسترجاع؟</b>
              <span className="small muted">1. قدّم الطلب من صفحة الطلب.</span>
              <span className="small muted">2. فحص الجهاز في يوم عمل واحد.</span>
              <span className="small muted">3. رد المبلغ أو استبدال بجهاز بنفس السعر.</span>
            </div>
          </div>
        )}

        {tab === 'return' && (
          <div className="card stack" style={{ gap: 8 }}>
            <b className="small">الاسترجاع خلال {RETURN_DAYS} يوم</b>
            <p className="small muted">
              لو الجهاز مش زي الوصف أو فيه عيب ظهر مع الاستخدام العادي، بتفتح طلب استرجاع وبيتراجع من المنصة.
              الرد بيتم على محفظة تجريبية أو استبدال، ومفيش تحويل بنكي حقيقي في النسخة دي.
            </p>
            <div className="row wrap" style={{ gap: 8 }}>
              <Link className="btn btn--sm" href="/support"><IconReturn size={14} /> افتح طلب استرجاع</Link>
              <Link className="btn btn--sm btn--ghost" href="/orders">طلباتي</Link>
            </div>
          </div>
        )}

        {tab === 'cancel' && (
          <div className="card stack" style={{ gap: 8 }}>
            <b className="small">إلغاء الطلب</b>
            <p className="small muted">
              تقدر تلغي طلب الصيانة قبل بدء الشغل من صفحة الطلب. بعد بدء الشغل بيتحول لنزاع لو فيه خلاف على السعر.
            </p>
            <Link className="btn btn--sm btn--ghost" href="/orders" style={{ alignSelf: 'flex-start' }}>روح لطلباتي</Link>
          </div>
        )}

        <div className="note small" style={{ marginTop: 14 }}>{POLICY_DRAFT_NOTE}</div>
      </main>
      <Footer />
    </>
  );
}
