'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { egp } from '@/lib/format';
import { WITHDRAW_CAP_NOTE } from '@/lib/market';

type Props = { balance: number; cap: number; usedToday: number };

export default function WalletTools({ balance, cap, usedToday }: Props) {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [request, setRequest] = useState<{ id: string; code: string } | null>(null);
  const [entered, setEntered] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const remaining = Math.max(0, cap - usedToday);

  async function withdraw() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نسجل السحب.');
        return;
      }
      setRequest({ id: data.id, code: data.code });
      setAmount('');
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!request) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/withdrawals/confirm', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: request.id, code: entered }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'الكود مش صح.');
        return;
      }
      setConfirmed(true);
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (confirmed) {
    return <div className="note note--ok small">تم تأكيد التسليم بالكود. العملية اتقفلت في السجل (تجريبي).</div>;
  }

  if (request) {
    return (
      <div className="card stack" style={{ gap: 10 }}>
        <b className="small">كود التحقق قبل تسليم الكاش</b>
        <p className="small muted">
          في التشغيل الحقيقي الكود بيتبعت لك في رسالة، والمندوب بيدخله قبل ما يسلمك الفلوس. هنا الكود ظاهر لك عشان
          تجرب الخطوة.
        </p>
        <div className="row" style={{ gap: 8 }}>
          <span className="badge badge--warn mono">{request.code}</span>
          <span className="tiny dim">الكود ده للعرض بس</span>
        </div>
        <label className="field">
          <span className="label">اكتب الكود لتأكيد الاستلام</span>
          <input className="input mono" value={entered} onChange={(e) => setEntered(e.target.value)} maxLength={6} inputMode="numeric" />
        </label>
        {error && <div className="err">{error}</div>}
        <button className="btn" type="button" onClick={confirm} disabled={busy || entered.length !== 6}>
          {busy ? 'بنأكد…' : 'أكد التسليم'}
        </button>
      </div>
    );
  }

  return (
    <div className="card stack" style={{ gap: 10 }}>
      <div className="row between wrap" style={{ gap: 4 }}>
        <b className="small">اطلب سحب من المحفظة</b>
        <span className="tiny dim">المتاح النهاردة {egp(remaining)}</span>
      </div>
      <label className="field">
        <span className="label">المبلغ (ج.م)</span>
        <input className="input num" type="number" inputMode="numeric" min={1} max={remaining} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </label>
      {error && <div className="err">{error}</div>}
      <button className="btn" type="button" onClick={withdraw} disabled={busy || !amount || Number(amount) <= 0 || Number(amount) > balance || Number(amount) > remaining}>
        {busy ? 'بنسجل…' : 'اطلب السحب'}
      </button>
      <span className="tiny dim">
        السحب تجريبي: بنسجل العملية في المحفظة وبنديك كود تحقق، ومفيش كاش حقيقي بيتحرك. الرصيد المتاح {egp(balance)} وسقف
        اليوم {egp(cap)}.
      </span>
      <span className="tiny dim">{WITHDRAW_CAP_NOTE}</span>
    </div>
  );
}
