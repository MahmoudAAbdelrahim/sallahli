'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { egp } from '@/lib/format';

type Props = { listingId: string; amount: number; signedIn: boolean; feePct: number };

export default function CheckoutForm({ listingId, amount, signedIn, feePct }: Props) {
  const router = useRouter();
  const [method, setMethod] = useState<'vodafone_cash' | 'cash_on_delivery'>('vodafone_cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fee = Math.round(amount * feePct) / 100;
  const net = Math.round((amount - fee) * 100) / 100;

  if (!signedIn) {
    return (
      <div className="card stack" style={{ gap: 10 }}>
        <b>محتاج حساب عشان تكمل</b>
        <p className="muted small">الدفع بيتم للمنصة، وعشان نسجل العملية في محفظة المتجر لازم يكون عندك حساب.</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn" href={`/login?next=/checkout/${listingId}`}>دخول</Link>
          <Link className="btn btn--ghost" href={`/register?next=/checkout/${listingId}`}>حساب جديد</Link>
        </div>
      </div>
    );
  }

  async function pay() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ listing_id: listingId, method }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نكمل العملية. جرّب تاني.');
        return;
      }
      router.push(`/purchase/${data.id}`);
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card stack" style={{ gap: 12 }}>
      <div className="stack" style={{ gap: 6 }}>
        <span className="label">طريقة الدفع</span>
        <label className="row" style={{ gap: 8 }}>
          <input type="radio" name="method" checked={method === 'vodafone_cash'} onChange={() => setMethod('vodafone_cash')} />
          <span className="small">فودافون كاش (تحويل للمنصة)</span>
        </label>
        <label className="row" style={{ gap: 8 }}>
          <input type="radio" name="method" checked={method === 'cash_on_delivery'} onChange={() => setMethod('cash_on_delivery')} />
          <span className="small">كاش عند الاستلام</span>
        </label>
      </div>

      <div className="stack" style={{ gap: 4 }}>
        <div className="row between small"><span className="muted">سعر الجهاز</span><b className="num">{egp(amount)}</b></div>
        <div className="row between small"><span className="muted">نسبة المنصة ({feePct}%)</span><b className="num">{egp(fee)}</b></div>
        <div className="row between small"><span className="muted">اللي بيتسجل للمتجر</span><b className="num">{egp(net)}</b></div>
        <hr className="hr" />
        <div className="row between"><b>الإجمالي اللي بتدفعه</b><b className="num">{egp(amount)}</b></div>
      </div>

      {error && <div className="err">{error}</div>}
      <button className="btn" type="button" onClick={pay} disabled={busy}>
        {busy ? 'بنأكد العملية…' : 'أكد الدفع التجريبي'}
      </button>
      <span className="tiny dim">
        الدفع هنا تجريبي بالكامل: مفيش تحويل حقيقي، ولا مبلغ بيتخصم منك، ولا كارت بيتسجل. الأرقام بتتسجل عشان تشوف
        المحفظة والنسبة شغالين إزاي.
      </span>
    </div>
  );
}
