import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حساب جديد — صلّحلي' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  const { next } = await searchParams;
  if (user) redirect(user.role === 'workshop' ? '/dashboard/workshop' : '/dashboard');
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <>
      <TopBar user={null} />
      <main className="shell" style={{ padding: '30px 16px 40px' }}>
        <div className="auth-wrap">
          <div className="card card--pad-lg stack" style={{ gap: 14, width: '100%', maxWidth: 460 }}>
            <Link href="/" className="brand">
              <span className="brand-mark">ص</span>
              <span>صلّحلي<small>أسيوط</small></span>
            </Link>
            <div className="stack" style={{ gap: 2 }}>
              <h1 className="h3">حساب جديد</h1>
              <p className="small dim">
                اختار حساب عميل تشتري وتتابع طلباتك، أو حساب صاحب محل تدير بيه متجرك. كل حساب بيدير شغله هو بس.
              </p>
            </div>
            <AuthForm mode="register" googleConfigured={googleConfigured} next={next} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
