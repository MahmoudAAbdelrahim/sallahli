'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import GoogleButton from './GoogleButton';

type Role = 'customer' | 'workshop';

export default function AuthForm({
  mode,
  googleConfigured = false,
  next,
}: {
  mode: 'login' | 'register';
  googleConfigured?: boolean;
  next?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState<Role>('customer');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    const payload: Record<string, string> = {
      phone: String(form.get('phone') ?? ''),
      password: String(form.get('password') ?? ''),
    };
    if (mode === 'register') {
      payload.name = String(form.get('name') ?? '');
      payload.role = role;
      if (role === 'workshop') {
        payload.store_name = String(form.get('store_name') ?? '');
        payload.store_area = String(form.get('store_area') ?? '');
        payload.store_phone = String(form.get('store_phone') ?? '');
        payload.store_hours = String(form.get('store_hours') ?? '');
      }
    }
    if (next) payload.next = next;
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'حصلت مشكلة، جرّب تاني');
        setBusy(false);
        return;
      }
      router.push(data.redirect ?? '/dashboard');
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="stack" style={{ gap: 14 }}>
      {mode === 'register' && (
        <div className="field">
          <span className="label">نوع الحساب</span>
          <div className="role-pick" role="group" aria-label="نوع الحساب">
            <button type="button" className="chip" aria-pressed={role === 'customer'} onClick={() => setRole('customer')}>
              <span>عميل</span>
              <small>يشتري ويتابع طلباته</small>
            </button>
            <button type="button" className="chip" aria-pressed={role === 'workshop'} onClick={() => setRole('workshop')}>
              <span>صاحب محل</span>
              <small>يدير متجره وأجهزته</small>
            </button>
          </div>
        </div>
      )}

      {mode === 'register' && (
        <label className="field">
          <span className="label">{role === 'workshop' ? 'اسمك انت' : 'الاسم'}</span>
          <input className="input" name="name" required minLength={3} maxLength={80} autoComplete="name" />
        </label>
      )}

      {mode === 'register' && role === 'workshop' && (
        <>
          <label className="field">
            <span className="label">اسم المحل</span>
            <input className="input" name="store_name" required minLength={3} maxLength={60} placeholder="مثال: موبايلات النور" />
          </label>
          <div className="grid g2">
            <label className="field">
              <span className="label">المنطقة (اختياري)</span>
              <input className="input" name="store_area" maxLength={40} placeholder="أسيوط" />
            </label>
            <label className="field">
              <span className="label">رقم المحل (اختياري)</span>
              <input className="input" name="store_phone" inputMode="tel" maxLength={11} placeholder="01xxxxxxxxx" />
            </label>
          </div>
          <p className="tiny dim">
            حساب صاحب المحل بيدير متجره هو بس: أجهزته ومبيعاته ومحفظته. مفيش أي صلاحيات إدارة للمنصة.
          </p>
          <label className="field">
            <span className="label">مواعيد العمل (اختياري)</span>
            <textarea
              className="input"
              name="store_hours"
              rows={3}
              maxLength={400}
              placeholder={'السبت – الخميس: 10 ص – 9 م\nالجمعة: مقفول'}
            />
            <span className="tiny dim">
              اكتبها بالطريقة اللي تناسبك، سطر لكل يوم أو فترة. تقدر تعدّلها في أي وقت من لوحة متجرك.
            </span>
          </label>
        </>
      )}

      <label className="field">
        <span className="label">رقم الموبايل</span>
        <input
          className="input"
          name="phone"
          inputMode="tel"
          required
          placeholder="01xxxxxxxxx"
          autoComplete="tel"
          pattern="01[0125][0-9]{8}"
        />
      </label>
      <label className="field">
        <span className="label">كلمة السر</span>
        <input
          className="input"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={100}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
      </label>
      {error && <p className="note note--err">{error}</p>}
      <button className="btn btn--block" type="submit" disabled={busy}>
        {busy ? 'لحظة…' : mode === 'login' ? 'دخول' : role === 'workshop' ? 'إنشاء حساب المحل' : 'إنشاء الحساب'}
      </button>
      <p className="small dim" style={{ textAlign: 'center' }}>
        {mode === 'login' ? (
          <>
            مفيش حساب؟ <Link className="link" href="/register">سجّل من هنا</Link>
          </>
        ) : (
          <>
            عندك حساب؟ <Link className="link" href="/login">دخول</Link>
          </>
        )}
      </p>
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <span className="hr grow" aria-hidden="true" />
        <span className="tiny dim">أو</span>
        <span className="hr grow" aria-hidden="true" />
      </div>
      <GoogleButton configured={googleConfigured} />
    </form>
  );
}
