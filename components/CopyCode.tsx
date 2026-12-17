'use client';

import { useState } from 'react';
import { IconCopy } from './Icons';

/** Copies a demo coupon code to the clipboard. Nothing is redeemed. */
export default function CopyCode({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className={className} onClick={copy} aria-label={`انسخ الكود ${code}`}>
      <span className="mono">{copied ? 'اتنسخ' : code}</span>
      <IconCopy size={13} />
    </button>
  );
}
