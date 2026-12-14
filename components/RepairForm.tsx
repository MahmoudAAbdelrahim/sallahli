'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { AREAS, DEVICES, PICKUP, estimateFor } from '@/lib/domain';
import { egp } from '@/lib/format';

type Props = { signedIn: boolean; defaultName?: string; defaultPhone?: string };

export default function RepairForm({ signedIn, defaultName, defaultPhone }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<(typeof DEVICES)[number] | null>(null);
  const [fault, setFault] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [notes, setNotes] = useState('');
  const [pickup, setPickup] = useState<(typeof PICKUP)[number]['key']>('home');
  const [area, setArea] = useState(AREAS[0]);
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ code: string; id: string } | null>(null);

  const estimate = useMemo(() => (device && fault ? estimateFor(device.name, fault) : null), [device, fault]);
  const fee = PICKUP.find((p) => p.key === pickup)?.fee ?? 0;

  async function submit() {
    if (!device || !fault) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          device_type: device.name,
          fault,
          brand,
          model,
          notes,
          pickup,
          area,
          address,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push('/login?next=/repair');
        return;
      }
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نسجّل الطلب. جرّب تاني.');
        setBusy(false);
        return;
      }
      setDone({ code: data.code, id: data.id });
      router.refresh();
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card stack fade-in" style={{ gap: 12 }}>
        <span className="badge badge--ok">تم تسجيل الطلب</span>
        <h3 className="h3">طلبك وصلنا</h3>
        <p className="muted">
          كود المتابعة <b className="mono">{done.code}</b>. احتفظ بالكود، وتقدر تتابع الطلب من صفحة «تتبع الطلب» أو من الداشبورد.
        </p>
        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn" href={`/dashboard/orders/${done.id}`}>افتح الطلب</Link>
          <Link className="btn btn--ghost" href={`/track?code=${done.code}`}>صفحة التتبع</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card card--pad-lg stack" style={{ gap: 16 }}>
      <div className="row between">
        <span className="small dim">خطوة {step + 1} من 3</span>
        <span className="badge">{step === 0 ? 'الجهاز والعطل' : step === 1 ? 'الاستلام' : 'المراجعة'}</span>
      </div>

      {step === 0 && (
        <>
          <div className="field">
            <span className="label">نوع الجهاز</span>
            <div className="grid g3">
              {DEVICES.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  className="chip"
                  style={{ height: 44, justifyContent: 'center' }}
                  aria-pressed={device?.key === d.key}
                  onClick={() => {
                    setDevice(d);
                    setFault('');
                  }}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>
          {device && (
            <div className="field">
              <span className="label">العطل</span>
              <div className="row wrap" style={{ gap: 8 }}>
                {device.faults.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className="chip"
                    aria-pressed={fault === f}
                    onClick={() => setFault(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}
          {estimate && (
            <p className="note note--info">
              التقدير المبدئي من {egp(estimate.min)} إلى {egp(estimate.max)}، والسعر النهائي بعد الفحص وبموافقتك.
            </p>
          )}
          <button className="btn btn--block" disabled={!device || !fault} onClick={() => setStep(1)}>
            التالي
          </button>
        </>
      )}

      {step === 1 && (
        <>
          <div className="form-grid form-grid--2">
            <label className="field">
              <span className="label">الماركة</span>
              <input className="input" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Samsung / Apple" maxLength={40} />
            </label>
            <label className="field">
              <span className="label">الموديل</span>
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} placeholder="A54 / iPhone 13" maxLength={40} />
            </label>
          </div>
          <div className="field">
            <span className="label">طريقة الاستلام</span>
            <div className="grid g3">
              {PICKUP.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className="chip"
                  style={{ height: 44, justifyContent: 'center' }}
                  aria-pressed={pickup === p.key}
                  onClick={() => setPickup(p.key)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          {pickup === 'home' && (
            <div className="form-grid form-grid--2">
              <label className="field">
                <span className="label">المنطقة</span>
                <select className="select" value={area} onChange={(e) => setArea(e.target.value)}>
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="label">العنوان بالتفصيل</span>
                <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="شارع، عمارة، دور" maxLength={160} />
              </label>
            </div>
          )}
          <label className="field">
            <span className="label">ملاحظات للفني (اختياري)</span>
            <textarea className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={600} placeholder="مثال: الشاشة بتلمع وهي بتفتح" />
          </label>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn--ghost" type="button" onClick={() => setStep(0)}>رجوع</button>
            <button className="btn grow" type="button" onClick={() => setStep(2)}>التالي</button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="stack" style={{ gap: 6 }}>
            <div className="kv"><span>الجهاز</span><b>{device?.name} · {fault}</b></div>
            {(brand || model) && <div className="kv"><span>الماركة/الموديل</span><b>{brand} {model}</b></div>}
            <div className="kv"><span>الاستلام</span><b>{PICKUP.find((p) => p.key === pickup)?.name}{fee ? ` (+${egp(fee)})` : ''}</b></div>
            {pickup === 'home' && <div className="kv"><span>العنوان</span><b>{area} · {address || '—'}</b></div>}
            {estimate && <div className="kv"><span>تقدير مبدئي</span><b>{egp(estimate.min)} – {egp(estimate.max)}</b></div>}
          </div>
          {!signedIn ? (
            <div className="note note--info">
              محتاج تدخل بحسابك الأول عشان نربط الطلب بيك وتتابعه.{' '}
              <Link className="link" href="/login?next=/repair">دخول</Link> أو{' '}
              <Link className="link" href="/register">حساب جديد</Link>
            </div>
          ) : (
            <p className="small dim">هنسجّل الطلب على حساب {defaultName} · {defaultPhone}</p>
          )}
          {error && <p className="note note--err">{error}</p>}
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn--ghost" type="button" onClick={() => setStep(1)}>رجوع</button>
            <button className="btn grow" type="button" onClick={submit} disabled={busy || !signedIn}>
              {busy ? 'بنرسل…' : 'تأكيد الطلب'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
