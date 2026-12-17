'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconStar } from './Icons';
import { RATE_MERCHANT_TAGS, RATE_TAGS } from '@/lib/demo';

function Stars({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="row" style={{ gap: 6 }} role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className="icon-btn"
          style={{ width: 40, height: 40, color: n <= value ? '#d9a12a' : 'var(--line-strong)' }}
          aria-pressed={n <= value}
          aria-label={`${n} من 5`}
          onClick={() => onChange(n)}
        >
          <IconStar size={20} />
        </button>
      ))}
    </div>
  );
}

export default function RateForm({ code }: { code: string }) {
  const router = useRouter();
  const [courier, setCourier] = useState(0);
  const [merchant, setMerchant] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t].slice(0, 6)));
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code, courier_stars: courier, merchant_stars: merchant, tags, body }),
      });
      const data = await res.json();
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

  if (done) {
    return (
      <div className="card stack" style={{ gap: 8 }}>
        <span className="badge badge--ok">شكرًا لتقييمك</span>
        <b className="small">التقييم اتسجل</b>
        <span className="small muted">التقييم ده جزء من بيانات النسخة التجريبية، ومش بيترتب عليه أي أثر على مندوب حقيقي.</span>
      </div>
    );
  }

  return (
    <div className="card stack" style={{ gap: 14 }}>
      <div className="stack" style={{ gap: 6 }}>
        <b className="small">قيّم المندوب</b>
        <Stars value={courier} onChange={setCourier} label="تقييم المندوب" />
      </div>
      <div className="stack" style={{ gap: 6 }}>
        <b className="small">قيّم المتجر (اختياري)</b>
        <Stars value={merchant} onChange={setMerchant} label="تقييم المتجر" />
      </div>
      <div className="stack" style={{ gap: 6 }}>
        <b className="small">إيه اللي عجبك؟</b>
        <div className="pill-row pill-row--wrap">
          {[...RATE_TAGS, ...RATE_MERCHANT_TAGS].map((t) => (
            <button key={t} type="button" className="chip" aria-pressed={tags.includes(t)} onClick={() => toggleTag(t)}>{t}</button>
          ))}
        </div>
      </div>
      <label className="field">
        <span className="label">ملاحظة (اختياري)</span>
        <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} maxLength={500} placeholder="اكتب تجربتك مع الاستلام والتغليف." />
      </label>
      {error && <p className="note note--err">{error}</p>}
      <button type="button" className="btn btn--block" disabled={busy || courier === 0} onClick={submit}>
        {busy ? 'بنرسل…' : 'أرسل التقييم'}
      </button>
    </div>
  );
}
