'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function VerificationForm() {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function run(method: 'face' | 'id_selfie') {
    setBusy(method);
    setError('');
    try {
      const res = await fetch('/api/verifications', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نكمل التوثيق.');
        return;
      }
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="grid g2">
      <div className="card stack" style={{ gap: 8 }}>
        <b className="small">التعرف على الوجه</b>
        <span className="tiny dim">الطريقة الأسرع، وهي اختيارية.</span>
        <button className="btn btn--sm" type="button" onClick={() => run('face')} disabled={!!busy}>
          {busy === 'face' ? 'بننفذ…' : 'جرّب التوثيق بالوش'}
        </button>
      </div>
      <div className="card stack" style={{ gap: 8 }}>
        <b className="small">بطاقة + سيلفي</b>
        <span className="tiny dim">بديل لو الوش مش متاح.</span>
        <button className="btn btn--sm btn--ghost" type="button" onClick={() => run('id_selfie')} disabled={!!busy}>
          {busy === 'id_selfie' ? 'بننفذ…' : 'جرّب التوثيق بالبطاقة'}
        </button>
      </div>
      {error && <div className="err">{error}</div>}
    </div>
  );
}
