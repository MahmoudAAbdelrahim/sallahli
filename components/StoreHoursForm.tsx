'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function StoreHoursForm({ hours }: { hours: string }) {
  const router = useRouter();
  const [value, setValue] = useState(hours);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const res = await fetch('/api/store/hours', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ hours: value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نحفظ المواعيد.');
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card stack" style={{ gap: 10 }} onSubmit={submit}>
      <div className="stack" style={{ gap: 2 }}>
        <b className="small">مواعيد العمل</b>
        <span className="tiny dim">اكتبها بالطريقة اللي تناسبك، سطر لكل يوم أو فترة. سيبها فاضية لو مش عايز تعرضها.</span>
      </div>
      <label className="field">
        <span className="label">المواعيد</span>
        <textarea
          className="input"
          rows={3}
          maxLength={400}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          placeholder={'السبت – الخميس: 10 ص – 9 م\nالجمعة: مقفول'}
        />
      </label>
      {error && <p className="note note--err small">{error}</p>}
      {saved && <p className="note small">المواعيد اتحفظت وظهرت في صفحة متجرك.</p>}
      <button className="btn btn--sm" type="submit" disabled={busy} style={{ alignSelf: 'flex-start' }}>
        {busy ? 'بنحفظ…' : 'حفظ المواعيد'}
      </button>
    </form>
  );
}
