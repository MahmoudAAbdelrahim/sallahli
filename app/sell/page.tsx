import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import SellForm from '@/components/SellForm';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'بيع جهازك — صلّحلي' };

export default async function SellPage() {
  const user = await getSessionUser();
  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30, maxWidth: 720 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">بيع</span>
          <h1 className="h2">عايز تبيع جهازك؟</h1>
          <p className="muted small">
            اكتب بيانات جهازك والسعر اللي عايزه. بنراجع الجهاز قبل النشر، وبيظهر في السوق جنب أجهزة المتاجر.
          </p>
        </div>
        <SellForm signedIn={!!user} />
      </main>
      <Footer />
    </>
  );
}
