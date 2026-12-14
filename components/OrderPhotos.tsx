'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Photo = { kind: string; url: string };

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
        <span className="card-title">صور الجهاز</span>
        <span className="tiny dim">قبل وبعد الإصلاح</span>
      </div>

      {photos.length === 0 && <p className="small dim">مفيش صور على الطلب ده لسه.</p>}

      {photos.length > 0 && (
        <div className="grid g2">
          {photos.map((p, i) => (
            <div key={`${p.url}-${i}`} className="stack" style={{ gap: 4 }}>
              <div className="photo photo--4x3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.kind === 'before' ? 'قبل الإصلاح' : 'بعد الإصلاح'} />
              </div>
              <span className="tiny dim">{p.kind === 'before' ? 'قبل' : 'بعد'}</span>
            </div>
          ))}
        </div>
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
