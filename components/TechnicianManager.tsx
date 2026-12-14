'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export type Tech = {
  id: string;
  name: string;
  specialty: string | null;
  phone: string | null;
  active: boolean;
  rating: string | null;
  jobs_done: number;
};

export default function TechnicianManager({ techs }: { techs: Tech[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('موبايلات');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(payload: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/technicians', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'مش قادرين نحفظ');
      else {
        setName('');
        setPhone('');
        router.refresh();
      }
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <form
        className="card stack"
        style={{ gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          send({ op: 'create', name, specialty, phone });
        }}
      >
        <span className="card-title">إضافة فني للورشة</span>
        <div className="form-grid form-grid--2">
          <label className="field">
            <span className="label">الاسم</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} placeholder="محمد عبد الله" />
          </label>
          <label className="field">
            <span className="label">التخصص</span>
            <select className="select" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option>موبايلات</option>
              <option>لابتوب</option>
              <option>بوردات</option>
              <option>أجهزة منزلية</option>
            </select>
          </label>
          <label className="field">
            <span className="label">الموبايل (اختياري)</span>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={11} placeholder="01xxxxxxxxx" />
          </label>
        </div>
        {error && <p className="err">{error}</p>}
        <button className="btn" disabled={busy || !name}>{busy ? '…' : 'حفظ'}</button>
      </form>

      <div className="list">
        {techs.length === 0 && <div className="empty">مفيش فنيين مسجلين في الورشة.</div>}
        {techs.map((t) => (
          <div key={t.id} className="item">
            <div className="grow">
              <b>{t.name}</b>
              <div className="small dim">{t.specialty ?? '—'} · {t.jobs_done} شغلانة</div>
            </div>
            <span className={t.active ? 'badge badge--ok' : 'badge badge--muted'}>
              {t.active ? 'متاح' : 'مش متاح'}
            </span>
            <button
              className="btn btn--sm btn--ghost"
              disabled={busy}
              onClick={() => send({ op: 'toggle', id: t.id, active: !t.active })}
            >
              {t.active ? 'إيقاف' : 'تفعيل'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
