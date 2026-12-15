'use client';

import { useState } from 'react';

/** Report a listing or a store. Moderation starts from the report, not from reading chats. */
export default function ReportButton({ targetType, targetId }: { targetType: 'listing' | 'store'; targetId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ target_type: targetType, target_id: targetId, reason }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'البلاغ ما اتبعتش');
      else {
        setDone(true);
        setOpen(false);
      }
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  if (done) return <span className="tiny dim">البلاغ وصل لإدارة المنصة، شكرًا.</span>;

  return (
    <div className="stack" style={{ gap: 6 }}>
      {!open ? (
        <button type="button" className="btn btn--sm btn--ghost" onClick={() => setOpen(true)}>
          بلّغ عن {targetType === 'listing' ? 'الإعلان' : 'المتجر'}
        </button>
      ) : (
        <form onSubmit={send} className="stack" style={{ gap: 6 }}>
          <textarea
            className="input"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="اكتب المشكلة باختصار"
            maxLength={500}
            required
            minLength={5}
          />
          <div className="row" style={{ gap: 6 }}>
            <button className="btn btn--sm" type="submit" disabled={busy || reason.trim().length < 5}>
              {busy ? 'بنبعت…' : 'ابعت البلاغ'}
            </button>
            <button className="btn btn--sm btn--ghost" type="button" onClick={() => setOpen(false)}>
              إلغاء
            </button>
          </div>
        </form>
      )}
      {error && <span className="tiny err">{error}</span>}
    </div>
  );
}
