import Link from 'next/link';
import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حساب جديد — صلّحلي' };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === 'workshop' ? '/dashboard/workshop' : '/dashboard');

  return (
    <>
      <TopBar user={null} />
      <main className="shell" style={{ padding: '30px 16px 40px' }}>
        <div className="auth-wrap">
          <div className="card card--pad-lg stack" style={{ gap: 14, width: '100%', maxWidth: 440 }}>
            <Link href="/" className="brand">
              <span className="brand-mark">ص</span>
              <span>صلّحلي<small>أسيوط</small></span>
            </Link>
            <div className="stack" style={{ gap: 2 }}>
              <h1 className="h3">حساب جديد</h1>
              <p className="small dim">حساب واحد يخليك تتابع أجهزتك وطلباتك وشات الفني.</p>
            </div>
            <AuthForm mode="register" />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
