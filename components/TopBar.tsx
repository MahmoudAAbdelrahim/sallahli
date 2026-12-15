import Link from 'next/link';
import type { SessionUser } from '@/lib/auth';
import { IconLogo, IconUser } from './Icons';
import MobileMenu from './MobileMenu';
import LogoutButton from './LogoutButton';
import ThemeToggle from './ThemeToggle';

const links = [
  { href: '/', label: 'الرئيسية' },
  { href: '/market', label: 'السوق' },
  { href: '/stores', label: 'المتاجر' },
  { href: '/repair', label: 'صيانة' },
  { href: '/track', label: 'تتبع الطلب' },
  { href: '/pricing', label: 'الأسعار' },
  { href: '/how-it-works', label: 'إزاي يعمل' },
];

export default function TopBar({ user }: { user: SessionUser | null }) {
  return (
    <>
      <header className="topbar">
        <div className="shell topbar-in">
          <Link href="/" className="brand" aria-label="صلّحلي — الرئيسية">
            <span className="brand-mark"><IconLogo size={19} /></span>
            <span>
              صلّحلي
              <small>أسيوط</small>
            </span>
          </Link>
          <nav className="nav" aria-label="أقسام الموقع">
            {links.map((l) => (
              <Link key={l.href} href={l.href}>{l.label}</Link>
            ))}
          </nav>
          <div className="tools">
            <ThemeToggle />
            <MobileMenu signedIn={!!user} />
            {user ? (
              <>
                <Link href="/dashboard" className="icon-btn">
                  <IconUser size={17} />
                  <span className="small">{user.name.split(' ')[0]}</span>
                </Link>
                <LogoutButton />
              </>
            ) : (
              <Link href="/login" className="btn btn--sm">دخول</Link>
            )}
          </div>
        </div>
      </header>
      <div className="topbar-space" aria-hidden="true" />
    </>
  );
}
