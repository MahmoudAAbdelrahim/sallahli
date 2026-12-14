'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export type ImageRow = { slot: string; url: string; alt: string; group: string; label?: string };

const LABELS: Record<string, string> = {
  hero_main: 'صورة الهيرو الرئيسية',
  about_workshop: 'صورة قسم «مين إحنا»',
  service_screen: 'خدمة: تغيير شاشة',
  service_battery: 'خدمة: بطارية',
  service_water: 'خدمة: دخول مية وبوردات',
  service_laptop: 'خدمة: لابتوب',
  team_1: 'صورة فني 1',
  team_2: 'صورة فني 2',
  team_3: 'صورة فني 3',
  cta_banner: 'بانر أسفل الصفحة',
};

const LIBRARY = [
  '/img/hero-tech.jpg',
  '/img/bench-repair.jpg',
  '/img/shop-interior.jpg',
  '/img/soldering.jpg',
  '/img/laptop-repair.jpg',
  '/img/workbench-tools.jpg',
  '/img/tech-laptop.jpg',
  '/img/broken-phone.jpg',
  '/img/shop.jpg',
  '/img/tech-1.jpg',
  '/img/tech-2.jpg',
];

export default function ImageAdmin({ rows, canUpload }: { rows: ImageRow[]; canUpload: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [uploading, setUploading] = useState('');

  async function uploadTo(slot: string, alt: string, file: File) {
    setUploading(slot);
    setError('');
    setSaved('');
    try {
      const form = new FormData();
      form.append('file', file);
      const up = await fetch('/api/uploads', { method: 'POST', body: form });
      const upData = await up.json();
      if (!up.ok) {
        setError(upData.error ?? 'الرفع فشل');
        return;
      }
      setDraft((d) => ({ ...d, [slot]: upData.url }));
      await save(slot, upData.url, alt);
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setUploading('');
    }
  }

  const groups = Array.from(new Set(rows.map((r) => r.group)));

  async function save(slot: string, url: string, alt: string) {
    setBusy(slot);
    setError('');
    setSaved('');
    try {
      const res = await fetch('/api/images', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slot, url, alt }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'مش قادرين نحفظ الصورة');
      else {
        setSaved(slot);
        router.refresh();
      }
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <p className="note note--info">
        أي صورة في الموقع تتغير من هنا: الصق رابط صورة أو اختار واحدة من مكتبة الصور. مفيش حاجة محتاجة كود.
      </p>
      {error && <p className="note note--err">{error}</p>}
      {groups.map((group) => (
        <div key={group} className="stack" style={{ gap: 10 }}>
          <h3 className="h3">{group}</h3>
          <div className="grid g2 grid-stack-sm">
            {rows
              .filter((r) => r.group === group)
              .map((row) => {
                const value = draft[row.slot] ?? row.url;
                const isLocal = row.url.startsWith('/img/');
                return (
                  <div key={row.slot} className="card stack" style={{ gap: 10 }}>
                    <div className="photo photo--16x9">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={value || row.url} alt={row.alt} />
                    </div>
                    <div className="stack" style={{ gap: 2 }}>
                      <b className="small">{row.label ?? LABELS[row.slot] ?? row.slot}</b>
                      <span className="tiny dim mono">{row.slot}</span>
                    </div>
                    <input
                      className="input"
                      style={{ minHeight: 40, fontSize: 13 }}
                      value={value}
                      onChange={(e) => setDraft((d) => ({ ...d, [row.slot]: e.target.value }))}
                      aria-label={`رابط صورة ${row.slot}`}
                      placeholder="/img/... أو https://..."
                    />
                    <div className="row wrap" style={{ gap: 6 }}>
                      {LIBRARY.slice(0, 6).map((src) => (
                        <button
                          key={src}
                          type="button"
                          title={src}
                          onClick={() => setDraft((d) => ({ ...d, [row.slot]: src }))}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            overflow: 'hidden',
                            border: value === src ? '2px solid var(--violet)' : '1px solid var(--line)',
                            padding: 0,
                            cursor: 'pointer',
                            background: 'transparent',
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </button>
                      ))}
                    </div>
                    {canUpload && (
                      <label className="btn btn--sm btn--ghost" style={{ cursor: 'pointer', justifyContent: 'center' }} aria-label={`ارفع صورة ${row.slot}`}>
                        {uploading === row.slot ? 'بنرفع…' : 'ارفع من جهازك'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadTo(row.slot, row.alt, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                    <div className="row between">
                      <span className="tiny dim">{isLocal ? 'صورة من مكتبة الموقع' : row.url.startsWith('/api/media/') ? 'صورة مرفوعة' : 'رابط خارجي'}</span>
                      <button
                        className="btn btn--sm"
                        disabled={busy === row.slot || value === row.url}
                        onClick={() => save(row.slot, value, row.alt)}
                      >
                        {busy === row.slot ? '…' : saved === row.slot ? 'تم الحفظ' : 'حفظ'}
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
