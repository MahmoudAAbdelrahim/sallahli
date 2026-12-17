'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SUPPORT_TOPICS } from '@/lib/demo';

export default function SupportForm({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ topic, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نفتح تذكرة دلوقتي.');
        return;
      }
      setDone(data.code);
      setBody('');
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card stack" style={{ gap: 8 }}>
        <span className="badge badge--ok">اتفتحت تذكرة</span>
        <b className="small">رقم التذكرة <span className="mono">{done}</span></b>
        <span className="small muted">فريق الدعم بيرد هنا. التذاكر في النسخة التجريبية بتتسجل على المنصة بس، ومفيش رد بمواعيد حقيقية متعهد بيها.</span>
      </div>
    );
  }

  return (
    <div className="card stack" style={{ gap: 10 }}>
      <b className="small">افتح تذكرة</b>
      <div className="pill-row pill-row--wrap">
        {SUPPORT_TOPICS.map((t) => (
          <button key={t} type="button" className="chip" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>
        ))}
      </div>
      <textarea
        className="textarea"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={1000}
        placeholder="اكتب تفاصيل المشكلة، ورقم الطلب لو موجود."
      />
      {error && <p className="note note--err">{error}</p>}
      {!signedIn ? (
        <span className="note note--info small">محتاج تدخل بحسابك عشان نفتح تذكرة.</span>
      ) : null}
      <button type="button" className="btn btn--sm" disabled={busy || !signedIn || body.trim().length < 5} onClick={submit}>
        {busy ? 'بنفتح…' : 'أرسل'}
      </button>
    </div>
  );
}
