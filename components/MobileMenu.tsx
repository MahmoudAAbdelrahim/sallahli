'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const links = [
  { href: '/', label: 'الرئيسية' },
  { href: '/repair', label: 'اطلب صيانة' },
  { href: '/market', label: 'السوق' },
  { href: '/track', label: 'تتبع طلب' },
  { href: '/pricing', label: 'الأسعار' },
  { href: '/technicians', label: 'الفنيين' },
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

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
      {open && (
        <div className="sheet" role="dialog" aria-label="أقسام الموقع">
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
              <Link href="/login" className="btn btn--ghost">دخول</Link>
              <Link href="/register" className="btn">حساب جديد</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
