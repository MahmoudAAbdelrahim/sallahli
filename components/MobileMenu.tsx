'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const links = [
  { href: '/', label: 'الرئيسية' },
  { href: '/market', label: 'السوق' },
  { href: '/categories', label: 'أقسام المول' },
  { href: '/stores', label: 'المتاجر' },
  { href: '/compare', label: 'قارن جهازين' },
  { href: '/sell', label: 'بيع جهازك' },
  { href: '/repair', label: 'اطلب صيانة' },
  { href: '/orders', label: 'طلباتي' },
  { href: '/track', label: 'تتبع طلب' },
  { href: '/notifications', label: 'الإشعارات' },
  { href: '/offers', label: 'العروض والكوبونات' },
  { href: '/points', label: 'نقاطي والكاش باك' },
  { href: '/warranty', label: 'الضمان والاسترجاع' },
  { href: '/support', label: 'الدعم والمساعدة' },
  { href: '/help', label: 'المساعدة والقوانين' },
  { href: '/account', label: 'حسابي' },
  { href: '/pricing', label: 'الأسعار' },
  { href: '/technicians', label: 'الفنيين' },
  { href: '/how-it-works', label: 'إزاي تستخدم الموقع' },
];

export default function MobileMenu({ signedIn = false }: { signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const sheet = (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="أقسام الموقع">
      <button type="button" className="sheet-scrim" aria-label="إغلاق" onClick={() => setOpen(false)} />
      <div className="sheet-panel fade-in">
        <div className="row between" style={{ marginBottom: 10 }}>
          <b>أقسام الموقع</b>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
        </div>
        <nav className="stack" style={{ gap: 4 }}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="sheet-link" aria-current={pathname === l.href ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="stack" style={{ gap: 8, marginTop: 14 }}>
          {signedIn ? (
            <Link href="/dashboard" className="btn">لوحة التحكم</Link>
          ) : (
            <>
              <Link href="/login" className="btn btn--ghost">دخول</Link>
              <Link href="/register" className="btn">حساب جديد</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className="icon-btn menu-btn"
        aria-expanded={open}
        aria-label="أقسام الموقع"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="bars" aria-hidden="true"><i /><i /><i /></span>
      </button>
      {open && mounted ? createPortal(sheet, document.body) : null}
    </>
  );
}
