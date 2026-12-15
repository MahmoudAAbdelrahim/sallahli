'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const KEY = 'slh-howto-dismissed';

export default function HowToBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(localStorage.getItem(KEY) !== '1');
    } catch {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* private mode: it just shows again next visit */
    }
    setShow(false);
  }

  return (
    <div className="howto-banner" role="region" aria-label="إزاي تستخدم الموقع">
      <span className="howto-icon" aria-hidden="true">؟</span>
      <div className="grow stack" style={{ gap: 2 }}>
        <b className="small">أول مرة هنا؟ خد جولة سريعة</b>
        <span className="tiny dim">إزاي تشتري، إزاي تبيع جهازك، وإزاي الدفع والمحفظة شغالين.</span>
      </div>
      <Link className="btn btn--sm" href="/how-it-works">إزاي تستخدم الموقع</Link>
      <button type="button" className="icon-btn" onClick={dismiss} aria-label="إخفاء البانر">✕</button>
    </div>
  );
}
