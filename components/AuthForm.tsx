'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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
    }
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
        <label className="field">
          <span className="label">الاسم</span>
          <input className="input" name="name" required minLength={3} maxLength={80} autoComplete="name" />
        </label>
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
        {busy ? 'لحظة…' : mode === 'login' ? 'دخول' : 'إنشاء الحساب'}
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
      <a className="btn btn--ghost" href="/api/auth/google/start">كمّل بحساب جوجل</a>
    </form>
  );
}
