import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'دخول — صلّحلي' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ google?: string; next?: string }>;
}) {
  const user = await getSessionUser();
  const { google, next } = await searchParams;
  if (user) redirect(user.role === 'workshop' ? '/dashboard/workshop' : '/dashboard');
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <>
      <TopBar user={null} />
      <main className="shell" style={{ padding: '30px 16px 40px' }}>
        <div className="auth-wrap">
          <div className="card card--pad-lg stack" style={{ gap: 14, width: '100%', maxWidth: 420 }}>
            <Link href="/" className="brand">
              <span className="brand-mark">ص</span>
              <span>صلّحلي<small>أسيوط</small></span>
            </Link>
            <div className="stack" style={{ gap: 2 }}>
              <h1 className="h3">دخول</h1>
              <p className="small dim">بحسابك تتابع طلباتك أو تدير محلك.</p>
            </div>
            {google === 'unconfigured' && (
              <div className="note note--info small">
                الدخول بجوجل لسه محتاج إعداد: محتاجين Client ID و Client Secret من جوجل يتحطوا في إعدادات المشروع.
                لحد ما ده يحصل، الزرار بيرجعك هنا، والدخول بالموبايل شغال عادي.
              </div>
            )}
            {google && google !== 'unconfigured' && (
              <div className="note note--err small">الدخول بجوجل ما كملش. جرّب تاني أو ادخل بالموبايل.</div>
            )}
            <AuthForm mode="login" googleConfigured={googleConfigured} next={next} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
