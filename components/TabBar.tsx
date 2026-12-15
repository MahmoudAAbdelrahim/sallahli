'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconBox, IconChart, IconChat, IconHome, IconImage, IconUser, IconUsers, IconWrench } from './Icons';

type Tab = { href: string; label: string; icon: React.ReactNode };

export default function TabBar({ role }: { role: 'customer' | 'workshop' }) {
  const pathname = usePathname();
  const customerTabs: Tab[] = [
    { href: '/dashboard', label: 'الرئيسية', icon: <IconHome /> },
    { href: '/dashboard/orders', label: 'طلباتي', icon: <IconWrench /> },
    { href: '/dashboard/purchases', label: 'مشترياتي', icon: <IconBox /> },
    { href: '/dashboard/chat', label: 'الشات', icon: <IconChat /> },
  ];
  const workshopTabs: Tab[] = [
    { href: '/dashboard/workshop', label: 'الإدارة', icon: <IconHome /> },
    { href: '/dashboard/orders', label: 'الطلبات', icon: <IconWrench /> },
    { href: '/dashboard/wallet', label: 'المحفظة', icon: <IconChart /> },
    { href: '/dashboard/chat', label: 'الشات', icon: <IconChat /> },
    { href: '/dashboard/store', label: 'متجري', icon: <IconBox /> },
  ];
  const tabs = role === 'workshop' ? workshopTabs : customerTabs;

  return (
    <nav className="tabbar" aria-label="تنقل سريع">
      <div className="tabbar-in">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link key={t.href} href={t.href} aria-current={active ? 'page' : undefined}>
              {t.icon}
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
