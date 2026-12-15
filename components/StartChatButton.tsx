'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/** Opens the buyer ↔ seller chat for a listing, or sends guests to sign in first. */
export default function StartChatButton({
  listingId,
  signedIn,
  disabledReason,
  className = 'btn btn--ghost',
}: {
  listingId: string;
  signedIn: boolean;
  disabledReason?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (disabledReason) {
    return (
      <div className="stack" style={{ gap: 4 }}>
        <button className={className} type="button" disabled>
          كلّم البائع
        </button>
        <span className="tiny dim">{disabledReason}</span>
      </div>
    );
  }

  async function open() {
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(`/market/${listingId}`)}`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/listing-chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ listing_id: listingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'مش قادرين نفتح المحادثة');
        return;
      }
      router.push(`/dashboard/messages/${data.thread_id}`);
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 4 }}>
      <button className={className} type="button" onClick={open} disabled={busy}>
        {busy ? 'بنفتح…' : 'كلّم البائع'}
      </button>
      {error && <span className="tiny err">{error}</span>}
    </div>
  );
}
