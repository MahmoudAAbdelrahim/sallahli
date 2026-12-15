'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES, SPEC_FIELDS } from '@/lib/market';

const CONDITIONS = ['جديد', 'مستعمل كالجديد', 'مستعمل بحالة جيدة', 'مستعمل'];

export default function StoreListingForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].key);
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title, category, condition, price: Number(price), description, image_url: imageUrl, specs }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نضيف الجهاز.');
        return;
      }
      setDone(true);
      setTitle('');
      setPrice('');
      setDescription('');
      setSpecs({});
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="btn" type="button" onClick={() => setOpen(true)}>ضيف جهاز للسوق</button>
    );
  }

  return (
    <form className="card form-grid" onSubmit={submit}>
      <div className="row between">
        <b className="small">جهاز جديد في متجرك</b>
        <button className="icon-btn" type="button" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
      </div>
      <label className="field">
        <span className="label">اسم الجهاز</span>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required />
      </label>
      <div className="grid g2">
        <label className="field">
          <span className="label">النوع</span>
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="label">الحالة</span>
          <select className="select" value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid g2">
        <label className="field">
          <span className="label">السعر (ج.م)</span>
          <input className="input num" type="number" inputMode="numeric" min={1} value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>
        <label className="field">
          <span className="label">رابط الصورة (اختياري)</span>
          <input className="input" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} maxLength={300} placeholder="اسيبها فاضية وتظهر صورة افتراضية" />
        </label>
      </div>
      <label className="field">
        <span className="label">وصف</span>
        <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={600} />
      </label>
      <div className="stack" style={{ gap: 6 }}>
        <span className="label">المواصفات (بتظهر في صفحة الجهاز والمقارنة)</span>
        <div className="grid g2">
          {SPEC_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span className="tiny dim">{f.label}</span>
              <input className="input" value={specs[f.key] ?? ''} maxLength={80} onChange={(e) => setSpecs((s) => ({ ...s, [f.key]: e.target.value }))} />
            </label>
          ))}
        </div>
      </div>
      {error && <div className="err">{error}</div>}
      {done && <div className="note note--ok small">الجهاز اتضاف وظهر في السوق.</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'بنضيف…' : 'أضف الجهاز'}</button>
    </form>
  );
}
