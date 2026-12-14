'use client';

import { useEffect, useState } from 'react';
import { IconMoon, IconSun } from './Icons';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = document.documentElement.dataset.theme;
    setTheme(stored === 'dark' ? 'dark' : 'light');
  }, []);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('slh-theme', next);
      document.cookie = `slh-theme=${next}; path=/; max-age=31536000; samesite=lax`;
    } catch {}
    setTheme(next);
  }

  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الغامق'} aria-pressed={theme === 'dark'}>
      {theme === 'dark' ? <IconSun /> : <IconMoon />}
      <span className="sr">{theme === 'dark' ? 'فاتح' : 'غامق'}</span>
    </button>
  );
}
