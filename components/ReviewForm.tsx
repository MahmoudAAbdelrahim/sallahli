'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ReviewForm({ purchaseId }: { purchaseId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ purchase_id: purchaseId, rating, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نسجل التقييم.');
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (done) return <div className="note note--ok small">شكرًا، تقييمك اتسجل وظهر في صفحة المتجر.</div>;

  return (
    <form className="card form-grid" onSubmit={submit}>
      <b className="small">قيّم المتجر بعد العملية</b>
      <label className="field">
        <span className="label">التقييم</span>
        <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="label">تعليق (اختياري)</span>
        <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} maxLength={400} />
      </label>
      {error && <div className="err">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'بنحفظ…' : 'ابعت التقييم'}</button>
    </form>
  );
}
