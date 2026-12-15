'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { egp } from '@/lib/format';

type Plan = { id: string; name: string; price: string; days: number; blurb: string | null };

export default function AdsForm({ plans, balance }: { plans: Plan[]; balance: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function subscribe(planId: string) {
    setBusy(planId);
    setError('');
    setDone('');
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ plan_id: planId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نفعّل الاشتراك.');
        return;
      }
      setDone('الاشتراك اتفعّل (تجريبي) واتخصم من المحفظة.');
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="grid g3">
        {plans.map((p) => (
          <div key={p.id} className="card stack" style={{ gap: 6 }}>
            <b className="small">{p.name}</b>
            <b className="num">{egp(p.price)}</b>
            <span className="tiny dim">شهري · {p.days} يوم</span>
            {p.blurb && <span className="tiny dim">{p.blurb}</span>}
            <button
              className="btn btn--sm"
              type="button"
              onClick={() => subscribe(p.id)}
              disabled={!!busy || balance < Number(p.price)}
            >
              {busy === p.id ? 'بنفعل…' : balance < Number(p.price) ? 'الرصيد مش كافي' : 'اشترك'}
            </button>
          </div>
        ))}
      </div>
      {error && <div className="err">{error}</div>}
      {done && <div className="note note--ok small">{done}</div>}
    </div>
  );
}
