import Footer from '@/components/Footer';
import RepairForm from '@/components/RepairForm';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'اطلب صيانة — صلّحلي' };

export default async function RepairPage() {
  const user = await getSessionUser();
  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">طلب صيانة</span>
          <h1 className="h2">قولنا الجهاز فيه إيه</h1>
          <p className="muted small">دقيقة واحدة، وتقدير السعر بيظهر على طول. السعر النهائي بعد الفحص وبموافقتك.</p>
        </div>
        <div style={{ maxWidth: 640 }}>
          <RepairForm signedIn={!!user} defaultName={user?.name} defaultPhone={user?.phone} />
        </div>
      </main>
      <Footer />
    </>
  );
}
