'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconAlert,
  IconChart,
  IconHeadset,
  IconHome,
  IconStore,
  IconTruck,
  IconWallet,
  IconWrench,
  IconBox,
  IconUser,
} from './Icons';

type Tab = { href: string; label: string; icon: React.ReactNode };

const customerTabs: Tab[] = [
  { href: '/', label: 'الرئيسية', icon: <IconHome size={21} /> },
  { href: '/market', label: 'السوق', icon: <IconStore size={21} /> },
  { href: '/repair', label: 'الصيانة', icon: <IconWrench size={21} /> },
  { href: '/support', label: 'الدعم', icon: <IconHeadset size={21} /> },
  { href: '/track', label: 'تتبع', icon: <IconTruck size={21} /> },
];

const adminTabs: Tab[] = [
  { href: '/admin', label: 'الرئيسية', icon: <IconHome size={21} /> },
  { href: '/admin/users', label: 'حسابات', icon: <IconBox size={21} /> },
  { href: '/admin/stores', label: 'تجار', icon: <IconStore size={21} /> },
  { href: '/admin/reports', label: 'بلاغات', icon: <IconAlert size={21} /> },
  { href: '/admin/audit', label: 'تقارير', icon: <IconChart size={21} /> },
];

const merchantTabs: Tab[] = [
  { href: '/dashboard/workshop', label: 'الرئيسية', icon: <IconHome size={21} /> },
  { href: '/dashboard/orders', label: 'الطلبات', icon: <IconBox size={21} /> },
  { href: '/dashboard/wallet', label: 'المحفظة', icon: <IconWallet size={21} /> },
  { href: '/dashboard/revenue', label: 'الإحصائيات', icon: <IconChart size={21} /> },
  { href: '/dashboard/store', label: 'حسابي', icon: <IconUser size={21} /> },
];

/** Bottom navigation: the five destinations a customer uses, or the merchant's five.
 *  Hidden on wide screens, where the top bar links are used instead. */
export default function AppTabs({ role }: { role: 'customer' | 'workshop' | 'admin' }) {
  const pathname = usePathname() || '/';
  const admin = role === 'admin' && pathname.startsWith('/admin');
  if (role === 'admin' && !admin) return null;
  const merchant = role === 'workshop' && pathname.startsWith('/dashboard');
  const tabs = admin ? adminTabs : merchant ? merchantTabs : customerTabs;
  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/dashboard/workshop') return pathname === '/dashboard/workshop';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <div className="tabbar-space" aria-hidden="true" />
      <nav className="tabbar" aria-label="التنقل الرئيسي">
        <div className="tabbar-in">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} aria-current={isActive(t.href) ? 'page' : undefined}>
              {t.icon}
              <span>{t.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
