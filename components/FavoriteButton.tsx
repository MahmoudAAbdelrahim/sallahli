'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

/** Heart toggle backed by the favorites table. Sends you to sign-in when signed out. */
export default function FavoriteButton({
  listingId,
  initial,
  signedIn,
}: {
  listingId: string;
  initial: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) {
      router.push(`/login?next=/market/${listingId}`);
      return;
    }
    setBusy(true);
    const next = !on;
    setOn(next);
    try {
      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ listing_id: listingId }),
      });
      const data = await res.json();
      if (!res.ok) setOn(!next);
      else setOn(Boolean(data.favorited));
      router.refresh();
    } catch {
      setOn(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      aria-label={on ? 'شيل من المفضلة' : 'ضيف للمفضلة'}
    >
      <span aria-hidden="true" style={{ fontSize: 16, color: on ? '#c0392b' : 'inherit' }}>{on ? '♥' : '♡'}</span>
    </button>
  );
}
