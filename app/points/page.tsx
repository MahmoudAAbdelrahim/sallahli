import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconStar, IconTag } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { POINTS_RULES, POINTS_TO_EGP } from '@/lib/demo';
import { egp, day } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'نقاطي والكاش باك — صلّحلي' };

type Activity = { label: string; delta: number; at: string };

export default async function PointsPage() {
  const user = await getSessionUser();

  let earned = 0;
  let activity: Activity[] = [];
  if (user) {
    const purchases = await q<{ title: string; amount: string; created_at: string }>(
      'select title, amount, created_at from purchase_orders where buyer_id = $1 and status <> $2 order by created_at desc limit 20',
      [user.id, 'canceled'],
    ).catch(() => []);
    const reviews = await q<{ created_at: string; store_name: string | null }>(
      `select r.created_at, s.name as store_name from store_reviews r
         left join stores s on s.id = r.store_id
        where r.customer_id = $1 order by r.created_at desc limit 20`,
      [user.id],
    ).catch(() => []);

    const buyPoints = purchases.map((p) => ({
      label: `شراء ${p.title}`,
      delta: Math.floor(Number(p.amount) / 10),
      at: p.created_at,
    }));
    const reviewPoints = reviews.map((r) => ({
      label: `تقييم ${r.store_name ?? 'متجر'}`,
      delta: 20,
      at: r.created_at,
    }));
    activity = [...buyPoints, ...reviewPoints].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 10);
    earned = [...buyPoints, ...reviewPoints].reduce((sum, a) => sum + a.delta, 0);
  }

  const level = earned >= 2000 ? 'ذهبي' : earned >= 800 ? 'فضي' : 'برونزي';
  const nextAt = earned >= 2000 ? 2000 : earned >= 800 ? 2000 : 800;

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 4 }}>نقاطي والكاش باك</h1>
        <p className="small dim" style={{ marginBottom: 12 }}>برنامج مكافآت المنصة · أرقام تجريبية</p>

        <div className="balance-card" style={{ marginBottom: 12 }}>
          <div className="row between">
            <span className="bc-label">رصيد نقاطك</span>
            <span className="bc-chip"><IconStar size={12} /> مستوى {level}</span>
          </div>
          <div className="bc-value num">{earned} نقطة</div>
          <div className="bc-note">= {egp(Math.round(earned / POINTS_TO_EGP))} · {POINTS_TO_EGP} نقطة = 1 ج.م في النموذج التجريبي</div>
          <div className="progress-line" style={{ marginTop: 10, background: 'rgba(255,255,255,0.24)' }}>
            <i style={{ width: `${Math.min(100, Math.round((earned / nextAt) * 100))}%`, background: '#fff' }} />
          </div>
          <div className="bc-note" style={{ marginTop: 6 }}>
            {earned >= nextAt ? 'وصلت لأعلى مستوى في النموذج' : `فاضل ${nextAt - earned} نقطة للمستوى اللي بعده`}
          </div>
        </div>

        {!user && (
          <div className="card stack" style={{ gap: 8, marginBottom: 12 }}>
            <b>سجل دخولك تشوف نقاطك</b>
            <Link className="btn btn--sm" href="/login?next=/points" style={{ alignSelf: 'flex-start' }}>دخول</Link>
          </div>
        )}

        <div className="card stack" style={{ gap: 8, marginBottom: 12 }}>
          <b className="small">إزاي تكسب نقاط</b>
          {POINTS_RULES.map((r) => (
            <div key={r.label} className="kv">
              <span>{r.label}</span>
              <b className="num" style={{ color: 'var(--ok)' }}>{r.value}</b>
            </div>
          ))}
        </div>

        <div className="card stack" style={{ gap: 8, marginBottom: 12 }}>
          <b className="small">آخر الحركات</b>
          {activity.map((a, i) => (
            <div key={`${a.label}-${i}`} className="kv">
              <span>{a.label} <span className="tiny dim">· {day(a.at)}</span></span>
              <b className="num" style={{ color: 'var(--ok)' }}>+{a.delta}</b>
            </div>
          ))}
          {activity.length === 0 && <span className="small dim">لسه مفيش حركات. أول شراء أو تقييم هيزود نقاطك.</span>}
        </div>

        <div className="card stack" style={{ gap: 8 }}>
          <b className="small row" style={{ gap: 6 }}><IconTag size={14} /> تحويل النقاط لمحفظة</b>
          <p className="small muted">التحويل مقفول في النسخة التجريبية، لأن المحفظة نفسها أرقام عرض مش فلوس حقيقية.</p>
          <button type="button" className="btn btn--sm" disabled>حوّل للمحفظة (لسه مش مفعّل)</button>
        </div>
      </main>
      <Footer />
    </>
  );
}
