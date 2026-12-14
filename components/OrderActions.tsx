'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { STATUS_LABEL, nextStatuses, type OrderStatus } from '@/lib/domain';

type Tech = { id: string; name: string };

export default function OrderActions({
  orderId,
  role,
  status,
  technicians,
  technicianId,
}: {
  orderId: string;
  role: 'customer' | 'workshop';
  status: OrderStatus;
  technicians: Tech[];
  technicianId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [quote, setQuote] = useState('');
  const [note, setNote] = useState('');
  const [tech, setTech] = useState(technicianId ?? '');

  async function call(action: string, payload: Record<string, unknown>) {
    setBusy(action);
    setError('');
    try {
      const res = await fetch(`/api/orders/${orderId}/actions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'مش قادرين ننفّذ الطلب');
      else router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy('');
    }
  }

  const nexts = nextStatuses(status);

  if (role === 'customer') {
    if (status !== 'quoted') return null;
    return (
      <div className="card stack" style={{ gap: 10 }}>
        <span className="card-title">السعر جاهز، محتاجين موافقتك</span>
        <p className="small muted">لو وافقت، الفني بيكمّل الإصلاح على السعر المكتوب.</p>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn grow" disabled={!!busy} onClick={() => call('approve', {})}>
            {busy === 'approve' ? '…' : 'موافق، كمّل'}
          </button>
          <button className="btn btn--danger" disabled={!!busy} onClick={() => call('status', { status: 'canceled', note: 'رفض العميل للسعر' })}>
            رفض
          </button>
        </div>
        {error && <p className="err">{error}</p>}
      </div>
    );
  }

  return (
    <div className="card stack" style={{ gap: 12 }}>
      <span className="card-title">إدارة الطلب</span>

      <div className="field">
        <span className="label">الفني المسؤول</span>
        <div className="row" style={{ gap: 8 }}>
          <select className="select grow" value={tech} onChange={(e) => setTech(e.target.value)}>
            <option value="">بدون تعيين</option>
            {technicians.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <button
            className="btn btn--sm"
            disabled={!tech || busy === 'assign'}
            onClick={() => call('assign', { technician_id: tech })}
          >
            تعيين
          </button>
        </div>
      </div>

      {nexts.length > 0 && (
        <div className="field">
          <span className="label">الحالة</span>
          <div className="row wrap" style={{ gap: 8 }}>
            {nexts.map((s) => (
              <button
                key={s}
                className={`btn btn--sm${s === 'canceled' ? ' btn--danger' : ''}`}
                disabled={!!busy}
                onClick={() => call('status', { status: s, note })}
              >
                {busy === 'status' ? '…' : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="field">
        <span className="label">تسجيل سعر نهائي</span>
        <div className="row" style={{ gap: 8 }}>
          <input
            className="input grow"
            inputMode="decimal"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="مثال: 1250"
            aria-label="السعر النهائي"
          />
          <button
            className="btn btn--sm"
            disabled={!quote || busy === 'quote'}
            onClick={() => call('quote', { quote: Number(quote), note })}
          >
            إرسال السعر
          </button>
        </div>
      </div>

      <label className="field">
        <span className="label">ملاحظة على الحالة (اختياري)</span>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="مثال: تم تغيير الشاشة الأصلية" />
      </label>

      {error && <p className="err">{error}</p>}
    </div>
  );
}
