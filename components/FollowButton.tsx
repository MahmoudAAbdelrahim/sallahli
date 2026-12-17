'use client';

import { useEffect, useState } from 'react';
import { IconPlus, IconCheck } from './Icons';

/** Demo follow: remembered on this device only, and it says so. */
export default function FollowButton({ storeSlug }: { storeSlug: string }) {
  const key = `slh-follow-${storeSlug}`;
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setOn(localStorage.getItem(key) === '1');
    } catch {
      setOn(false);
    }
    setReady(true);
  }, [key]);

  function toggle() {
    const next = !on;
    setOn(next);
    try {
      localStorage.setItem(key, next ? '1' : '0');
    } catch {
      /* storage blocked, the button still reflects the tap for this visit */
    }
  }

  return (
    <button type="button" className={`chip${on ? ' chip--on' : ''}`} onClick={toggle} aria-pressed={on} disabled={!ready}>
      {on ? <IconCheck size={14} /> : <IconPlus size={14} />}
      {on ? 'بتتابع' : 'متابعة'}
    </button>
  );
}
