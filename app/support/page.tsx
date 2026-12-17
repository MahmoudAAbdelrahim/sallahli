import Link from 'next/link';
import Footer from '@/components/Footer';
import SupportForm from '@/components/SupportForm';
import TopBar from '@/components/TopBar';
import { IconAlert, IconChat, IconReturn, IconTag, IconTruck } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { SUPPORT_HOURS } from '@/lib/demo';
import { when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الدعم والمساعدة — صلّحلي' };

const TILES = [
  { href: '/track', label: 'تتبع طلب', icon: <IconTruck size={18} /> },
  { href: '/warranty', label: 'استرجاع أو ضمان', icon: <IconReturn size={18} /> },
  { href: '/help?tab=terms', label: 'مشكلة في الدفع', icon: <IconTag size={18} /> },
  { href: '/help?tab=faq', label: 'شكوى على تاجر', icon: <IconAlert size={18} /> },
];

export default async function SupportPage() {
  const user = await getSessionUser();
  const tickets = user
    ? await q<{ code: string; topic: string; body: string; status: string; created_at: string }>(
        'select code, topic, body, status, created_at from support_tickets where user_id = $1 order by created_at desc limit 10',
        [user.id],
      ).catch(() => [])
    : [];

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 4 }}>الدعم والمساعدة</h1>
        <p className="small dim" style={{ marginBottom: 12 }}>{SUPPORT_HOURS}</p>

        <div className="notice-card" style={{ marginBottom: 14 }}>
          <b className="row" style={{ gap: 8 }}><IconChat size={18} /> إحنا معاك خطوة بخطوة</b>
          <p>اسأل عن طلب، استرجاع، أو مشكلة في الدفع. فريق أسيوط متاح في مواعيد الدعم.</p>
          <div className="row" style={{ gap: 8 }}>
            <Link className="bc-btn bc-btn--solid" href="/help?tab=faq">أسئلة شائعة</Link>
            <Link className="bc-btn" href="/warranty">الضمان</Link>
          </div>
        </div>

        <div className="tiles4" style={{ marginBottom: 16 }}>
          {TILES.map((t) => (
            <Link key={t.href} href={t.href} className="quick-tile">
              {t.icon}
              <span>{t.label}</span>
            </Link>
          ))}
        </div>

        <div className="stack" style={{ gap: 10, marginBottom: 16 }}>
          <b className="small">تذاكرك</b>
          {tickets.map((t) => (
            <div key={t.code} className="card stack" style={{ gap: 4 }}>
              <div className="row between">
                <b className="small">{t.topic} · <span className="mono">{t.code}</span></b>
                <span className={`badge ${t.status === 'open' ? 'badge--warn' : 'badge--ok'}`}>
                  {t.status === 'open' ? 'مفتوحة' : t.status === 'answered' ? 'اترد عليها' : 'مقفولة'}
                </span>
              </div>
              <span className="small muted">{t.body}</span>
              <span className="tiny dim">{when(t.created_at)} · بيانات تجريبية</span>
            </div>
          ))}
          {tickets.length === 0 && <div className="empty">مفيش تذاكر لسه.</div>}
        </div>

        <SupportForm signedIn={!!user} />

        <div className="row wrap" style={{ gap: 8, marginTop: 14 }}>
          <Link className="btn btn--ghost btn--sm" href="/help">المساعدة والقوانين</Link>
          <Link className="btn btn--ghost btn--sm" href="/warranty">الضمان والاسترجاع</Link>
          <Link className="btn btn--ghost btn--sm" href="/orders">طلباتي</Link>
        </div>

        <div className="note small" style={{ marginTop: 14 }}>
          الدعم هنا شات تذاكر على المنصة بس. مفيش أرقام تليفون أو واتساب منشورة في النسخة التجريبية.
        </div>
      </main>
      <Footer />
    </>
  );
}
