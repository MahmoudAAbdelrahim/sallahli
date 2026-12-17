'use client';

import { useEffect, useState } from 'react';
import { IconCopy, IconShare } from './Icons';

/** Share the current product page. Links are real; the referral note is demo copy. */
export default function ShareSheet({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') setUrl(window.location.href);
  }, []);

  const targets = [
    { label: 'واتساب', href: `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}` },
    { label: 'تيليجرام', href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
    { label: 'فيسبوك', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="شارك الجهاز">
        <IconShare size={17} />
      </button>
      {open && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="مشاركة الجهاز">
          <button type="button" className="sheet-scrim" aria-label="إغلاق" onClick={() => setOpen(false)} />
          <div className="sheet-panel share-panel fade-in">
            <div className="row between" style={{ marginBottom: 10 }}>
              <b>شارك المنتج</b>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
            </div>
            <div className="share-grid">
              <button type="button" className="share-tile" onClick={copy}>
                <IconCopy size={18} />
                <span>{copied ? 'اتنسخ' : 'نسخ اللينك'}</span>
              </button>
              {targets.map((t) => (
                <a key={t.label} className="share-tile" href={t.href} target="_blank" rel="noreferrer noopener">
                  <IconShare size={18} />
                  <span>{t.label}</span>
                </a>
              ))}
            </div>
            <div className="note small" style={{ marginTop: 12 }}>
              لينك الدعوة والكوبونات وحكاية «كل صديق بيجيب 100 نقطة»: عيّنة للعرض بس في النسخة التجريبية،
              مفيش نقاط بتتحسب على مشاركة حقيقية.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
