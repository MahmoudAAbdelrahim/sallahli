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
    <div className="stack" style={{ gap: 10 }}>
      <div className="grid g2 grid-stack-sm">
        <div className="card stack" style={{ gap: 8 }}>
          <b className="small">١ · بطاقة + تعرف على الوجه</b>
          <span className="tiny dim">
            صورة البطاقة، وبعدها مقارنة الوش بالسيلفي. أسرع طريقة، وهي اختيارية مش إجبارية.
          </span>
          <button className="btn btn--sm" type="button" onClick={() => run('face')} disabled={!!busy}>
            {busy === 'face' ? 'بننفذ…' : 'جرّب: بطاقة + وش'}
          </button>
        </div>
        <div className="card stack" style={{ gap: 8 }}>
          <b className="small">٢ · بطاقة + سيلفي بدون تعرف على الوجه</b>
          <span className="tiny dim">
            نفس الخطوة من غير أي مقارنة للوش، لو مش موافق على التعرف على الوجه.
          </span>
          <button className="btn btn--sm btn--ghost" type="button" onClick={() => run('id_selfie')} disabled={!!busy}>
            {busy === 'id_selfie' ? 'بننفذ…' : 'جرّب: بطاقة + سيلفي'}
          </button>
        </div>
      </div>
      <span className="tiny dim">
        الاتنين تجريبيين: مفيش كاميرا بتفتح، ومفيش صورة بطاقة أو سيلفي بتترفع أو بتتخزن أو بتتبعت لأي جهة. السجل بيسجل
        الطريقة اللي اخترتها بس.
      </span>
      {error && <div className="err">{error}</div>}
    </div>
  );
}
