import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconStar, IconWrench } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الفنيين — صلّحلي' };

type TechRow = { id: string; name: string; specialty: string | null; rating: string | null; jobs_done: number; active: boolean };

export default async function TechniciansPage() {
  const user = await getSessionUser();
  let techs: TechRow[] = [];
  try {
    techs = await q<TechRow>('select id, name, specialty, rating, jobs_done, active from technicians order by jobs_done desc');
  } catch {
    techs = [];
  }

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">الفريق</span>
          <h1 className="h2">فنيين صلّحلي</h1>
          <p className="muted small">دي فنيين المحل. كل واحد على تخصصه، وتقييمه من العملاء بعد التسليم.</p>
        </div>
        <div className="grid g3">
          {techs.map((t) => (
            <div key={t.id} className="card row">
              <span className="brand-mark" style={{ borderRadius: 14 }}><IconWrench size={18} /></span>
              <div className="grow">
                <b>{t.name}</b>
                <div className="small dim">{t.specialty ?? 'صيانة عامة'} · {t.jobs_done} شغلانة</div>
              </div>
              <span className="badge badge--warn"><IconStar size={12} /> {t.rating ?? '—'}</span>
            </div>
          ))}
          {techs.length === 0 && <div className="empty">الفريق بيتسجل حالًا.</div>}
        </div>

        <div className="card card--pad-lg stack" style={{ gap: 10, marginTop: 18 }}>
          <b className="h3">محتاج صيانة؟</b>
          <p className="small muted">
            صلّحلي محل واحد في أسيوط، والفنيين اللي فوق هما اللي بيستلموا جهازك. اطلب من الموقع وهنمر عليك.
          </p>
          <div className="row wrap" style={{ gap: 8 }}>
            <Link className="btn" href="/repair">اطلب صيانة</Link>
            <Link className="btn btn--ghost" href="/pricing">شوف الأسعار</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
