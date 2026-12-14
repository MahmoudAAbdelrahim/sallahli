'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function TrackForm({ initial }: { initial?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initial ?? '');
  return (
    <form
      className="row wrap"
      onSubmit={(e) => {
        e.preventDefault();
        const clean = code.trim().toUpperCase();
        if (clean) router.push(`/track?code=${encodeURIComponent(clean)}`);
      }}
    >
      <input
        className="input mono grow"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="SLH-XXXXXX"
        aria-label="كود الطلب"
        maxLength={12}
      />
      <button className="btn" type="submit">تتبّع</button>
    </form>
  );
}
