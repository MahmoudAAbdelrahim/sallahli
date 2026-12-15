import { redirect } from 'next/navigation';
import TabBar from '@/components/TabBar';
import TopBar from '@/components/TopBar';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role === 'admin') redirect('/admin');
  return (
    <>
      <TopBar user={user} />
      <div className="shell dash">{children}</div>
      <TabBar role={user.role} />
    </>
  );
}
