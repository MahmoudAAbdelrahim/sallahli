'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CATEGORIES, SPEC_FIELDS } from '@/lib/market';

const CONDITIONS = ['جديد', 'مستعمل كالجديد', 'مستعمل بحالة جيدة', 'مستعمل'];

export default function SellForm({ signedIn }: { signedIn: boolean }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].key);
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [price, setPrice] = useState('');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/sell', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title, category, condition, price: Number(price), area, description, specs }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نسجّل الجهاز. جرّب تاني.');
        return;
      }
      setDone(true);
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (!signedIn) {
    return (
      <div className="card stack" style={{ gap: 10 }}>
        <b>محتاج حساب الأول</b>
        <p className="muted small">عشان تبيع جهازك لازم يكون عندك حساب، ونقدر نكلمك على الطلب.</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn" href="/login?next=/sell">دخول</Link>
          <Link className="btn btn--ghost" href="/register?next=/sell">حساب جديد</Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="card stack" style={{ gap: 10 }}>
        <span className="badge badge--ok">تم الاستلام</span>
        <b>جهازك في قايمة المراجعة</b>
        <p className="muted small">
          فريقنا بيراجع الأجهزة اللي بيبعها العملاء قبل النشر، وبنتواصل معاك على الموبايل المسجل لو محتاجين أي تفاصيل.
        </p>
        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn" href="/market">اتفرج على السوق</Link>
          <Link className="btn btn--ghost" href="/dashboard/purchases">حسابي</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="card form-grid" onSubmit={submit}>
      <label className="field">
        <span className="label">اسم الجهاز</span>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required placeholder="مثال: موبايل 128 جيجا" />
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
          <span className="label">السعر اللي عايزه (ج.م)</span>
          <input className="input num" type="number" inputMode="numeric" min={1} max={1000000} value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>
        <label className="field">
          <span className="label">المنطقة</span>
          <input className="input" value={area} onChange={(e) => setArea(e.target.value)} maxLength={40} placeholder="اختياري" />
        </label>
      </div>
      <label className="field">
        <span className="label">وصف قصير</span>
        <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={600} placeholder="حالة الجهاز، الملحقات، أي عيوب" />
      </label>

      <div className="stack" style={{ gap: 6 }}>
        <span className="label">المواصفات (اختياري، بتظهر في المقارنة)</span>
        <div className="grid g2">
          {SPEC_FIELDS.map((f) => (
            <label key={f.key} className="field">
              <span className="tiny dim">{f.label}</span>
              <input
                className="input"
                value={specs[f.key] ?? ''}
                maxLength={80}
                onChange={(e) => setSpecs((s) => ({ ...s, [f.key]: e.target.value }))}
              />
            </label>
          ))}
        </div>
      </div>

      {error && <div className="err">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? 'بنرفع الجهاز…' : 'ابعته للمراجعة'}</button>
      <span className="tiny dim">الجهاز مش بينشر على طول: فريقنا بيراجعه الأول.</span>
    </form>
  );
}
