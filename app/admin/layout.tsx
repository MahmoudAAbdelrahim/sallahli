import Link from 'next/link';
import TopBar from '@/components/TopBar';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const tabs = [
  { href: '/admin', label: 'نظرة عامة' },
  { href: '/admin/users', label: 'الحسابات' },
  { href: '/admin/stores', label: 'المتاجر' },
  { href: '/admin/listings', label: 'الإعلانات' },
  { href: '/admin/reports', label: 'البلاغات' },
  { href: '/admin/ops', label: 'إعدادات المنصة' },
  { href: '/admin/audit', label: 'سجل الإجراءات' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('admin');
  return (
    <>
      <TopBar user={user} />
      <div className="shell" style={{ paddingTop: 14, paddingBottom: 40 }}>
        <div className="row wrap" style={{ gap: 6, marginBottom: 16 }}>
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className="chip">
              {t.label}
            </Link>
          ))}
        </div>
        {children}
      </div>
    </>
  );
}
