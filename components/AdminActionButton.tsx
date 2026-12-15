'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Small button that fires one platform-admin operation and refreshes the page. */
export default function AdminActionButton({
  op,
  id,
  value,
  status,
  label,
  tone = 'ghost',
}: {
  op: string;
  id?: string;
  value?: boolean;
  status?: string;
  label: string;
  tone?: 'ghost' | 'soft' | 'danger' | 'primary';
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ op, id, value, status }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'الإجراء ما تمش');
      else router.refresh();
    } catch {
      setError('الشبكة قطعت');
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="stack" style={{ gap: 2 }}>
      <button
        type="button"
        className={`btn btn--sm ${tone === 'ghost' ? 'btn--ghost' : tone === 'danger' ? 'btn--danger' : tone === 'primary' ? '' : 'btn--soft'}`}
        onClick={run}
        disabled={busy}
      >
        {busy ? '…' : label}
      </button>
      {error && <span className="tiny err">{error}</span>}
    </span>
  );
}
