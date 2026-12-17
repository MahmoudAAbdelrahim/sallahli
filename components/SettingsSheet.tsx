'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconMoon, IconSun } from './Icons';

const FONT_KEY = 'slh-font-scale';
const THEME_KEY = 'slh-theme';

/** Display settings: light/dark and text size. Both persist on this device. */
export default function SettingsSheet() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [scale, setScale] = useState(100);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const theme = document.documentElement.dataset.theme;
    setDark(theme === 'dark');
    const stored = Number(localStorage.getItem(FONT_KEY) ?? '100');
    if (Number.isFinite(stored) && stored >= 85 && stored <= 130) {
      setScale(stored);
      document.documentElement.style.fontSize = `${stored}%`;
    }
  }, []);

  function applyTheme(next: boolean) {
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      document.cookie = `slh-theme=${next ? 'dark' : 'light'}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      /* storage blocked, the theme still changes for this visit */
    }
  }

  function applyScale(next: number) {
    setScale(next);
    document.documentElement.style.fontSize = `${next}%`;
    try {
      localStorage.setItem(FONT_KEY, String(next));
    } catch {
      /* storage blocked, size still applies for this visit */
    }
  }

  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="إعدادات العرض">
        <span aria-hidden="true" style={{ fontSize: 15 }}>Aa</span>
      </button>
      {open && mounted
        ? createPortal(
        <div className="sheet" role="dialog" aria-modal="true" aria-label="إعدادات العرض">
          <button type="button" className="sheet-scrim" aria-label="إغلاق" onClick={() => setOpen(false)} />
          <div className="sheet-panel share-panel fade-in">
            <div className="row between" style={{ marginBottom: 14 }}>
              <b>إعدادات العرض</b>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
            </div>

            <div className="row between" style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="small row" style={{ gap: 8 }}>
                {dark ? <IconMoon size={16} /> : <IconSun size={16} />} الوضع الليلي
              </span>
              <button
                type="button"
                className={`chip${dark ? ' chip--on' : ''}`}
                aria-pressed={dark}
                onClick={() => applyTheme(!dark)}
              >
                {dark ? 'مفعّل' : 'مقفول'}
              </button>
            </div>

            <div className="stack" style={{ gap: 8, padding: '14px 0' }}>
              <div className="row between">
                <span className="small">حجم الخط</span>
                <span className="tiny dim num">{scale}%</span>
              </div>
              <input
                type="range"
                min={85}
                max={130}
                step={5}
                value={scale}
                onChange={(e) => applyScale(Number(e.target.value))}
                aria-label="حجم الخط"
                style={{ width: '100%' }}
              />
              <div className="row between tiny dim">
                <span>صغير</span>
                <span>كبير</span>
              </div>
            </div>

            <p className="tiny dim">الإعدادات دي بتتخزن على الجهاز ده بس.</p>
          </div>
        </div>,
        document.body,
      )
        : null}
    </>
  );
}
