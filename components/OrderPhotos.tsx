'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Photo = { kind: string; url: string };

/**
 * Before / after photos of the same device, shown side by side so the repair
 * can be compared at a glance.
 */
export default function OrderPhotos({
  orderId,
  photos,
  canUpload,
}: {
  orderId: string;
  photos: Photo[];
  canUpload: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const before = photos.filter((p) => p.kind === 'before');
  const after = photos.filter((p) => p.kind === 'after');
  const rows = Math.max(before.length, after.length);

  async function upload(file: File, kind: 'before' | 'after') {
    setBusy(kind);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const up = await fetch('/api/uploads', { method: 'POST', body: form });
      const upData = await up.json();
      if (!up.ok) {
        setError(upData.error ?? 'الرفع فشل');
        return;
      }
      const res = await fetch(`/api/orders/${orderId}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'photo', kind, url: upData.url }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'مش قادرين نربط الصورة بالطلب');
      else router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="card stack" style={{ gap: 10 }}>
      <div className="row between">
        <span className="card-title">مقارنة قبل وبعد الإصلاح</span>
        <span className="tiny dim">نفس الجهاز</span>
      </div>

      {rows === 0 && <p className="small dim">مفيش صور على الطلب ده لسه.</p>}

      {rows > 0 && (
        <div className="stack" style={{ gap: 10 }}>
          <div className="ba-grid">
            <span className="ba-label">قبل الإصلاح</span>
            <span className="ba-label">بعد الإصلاح</span>
          </div>
          {Array.from({ length: rows }).map((_, i) => {
            const b = before[i];
            const a = after[i];
            return (
              <div className="ba-grid" key={i}>
                <div className="ba-cell">
                  {b ? (
                    <div className="photo photo--4x3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.url} alt="قبل الإصلاح" />
                    </div>
                  ) : (
                    <div className="ba-empty">مفيش صورة قبل</div>
                  )}
                </div>
                <div className="ba-cell">
                  {a ? (
                    <div className="photo photo--4x3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.url} alt="بعد الإصلاح" />
                    </div>
                  ) : (
                    <div className="ba-empty">لسه مفيش صورة بعد</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rows > 0 && (
        <p className="tiny dim">
          الصور هنا عيّنة للعرض على النسخة التجريبية. صور الجهاز الحقيقي بترفعها الورشة من نفس الشاشة.
        </p>
      )}

      {canUpload && (
        <>
          <div className="row wrap" style={{ gap: 8 }}>
            <label className="btn btn--sm btn--ghost" style={{ cursor: 'pointer', justifyContent: 'center' }} aria-label="ارفع صورة قبل">
              {busy === 'before' ? 'بنرفع…' : '+ صورة قبل'}
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f, 'before');
                e.target.value = '';
              }} />
            </label>
            <label className="btn btn--sm btn--ghost" style={{ cursor: 'pointer', justifyContent: 'center' }} aria-label="ارفع صورة بعد">
              {busy === 'after' ? 'بنرفع…' : '+ صورة بعد'}
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f, 'after');
                e.target.value = '';
              }} />
            </label>
          </div>
          <p className="tiny dim">JPG أو PNG أو WebP، أقل من 6 ميجا.</p>
        </>
      )}

      {error && <p className="err">{error}</p>}
    </div>
  );
}
