'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { egp } from '@/lib/format';

export type InventoryItem = {
  id: string;
  name: string;
  category: string | null;
  sku: string | null;
  qty: number;
  cost: string | null;
  price: string | null;
  image_url: string | null;
};

export default function InventoryManager({ items }: { items: InventoryItem[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('قطع غيار');
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editQty, setEditQty] = useState('');
  const [editPrice, setEditPrice] = useState('');

  async function post(payload: Record<string, unknown>) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? 'مش قادرين نحفظ');
      else {
        setName('');
        setQty('1');
        setPrice('');
        router.refresh();
      }
    } catch {
      setError('الشبكة قطعت. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <form
        className="card stack"
        style={{ gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          post({ op: 'create', name, category, qty: Number(qty), price: Number(price || 0) });
        }}
      >
        <span className="card-title">إضافة صنف</span>
        <div className="form-grid form-grid--2">
          <label className="field">
            <span className="label">الاسم</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} placeholder="شاشة آيفون 13" />
          </label>
          <label className="field">
            <span className="label">التصنيف</span>
            <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>قطع غيار</option>
              <option>إكسسوار</option>
              <option>أجهزة</option>
              <option>أدوات</option>
            </select>
          </label>
          <label className="field">
            <span className="label">الكمية</span>
            <input className="input" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label className="field">
            <span className="label">سعر البيع</span>
            <input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
          </label>
        </div>
        {error && <p className="err">{error}</p>}
        <button className="btn" disabled={busy || !name}>{busy ? '…' : 'حفظ الصنف'}</button>
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="scroll-x">
          <table className="table">
            <thead>
              <tr>
                <th>الصنف</th>
                <th>التصنيف</th>
                <th>الكمية</th>
                <th>سعر البيع</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td colSpan={5} className="dim small" style={{ padding: 18 }}>المخزون فاضي، ابدأ بإضافة صنف.</td></tr>
              )}
              {items.map((it) => (
                <tr key={it.id}>
                  <td><b>{it.name}</b>{it.sku ? <span className="dim small"> · {it.sku}</span> : null}</td>
                  <td className="small dim">{it.category ?? '—'}</td>
                  <td>
                    {editing === it.id ? (
                      <input className="input" style={{ minHeight: 36, width: 80 }} value={editQty} onChange={(e) => setEditQty(e.target.value)} inputMode="numeric" aria-label="الكمية" />
                    ) : (
                      <span className={it.qty <= 2 ? 'badge badge--warn' : 'num'}>{it.qty}</span>
                    )}
                  </td>
                  <td>
                    {editing === it.id ? (
                      <input className="input" style={{ minHeight: 36, width: 100 }} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} inputMode="decimal" aria-label="السعر" />
                    ) : (
                      egp(it.price)
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {editing === it.id ? (
                      <div className="row" style={{ gap: 6 }}>
                        <button
                          className="btn btn--sm"
                          disabled={busy}
                          onClick={async () => {
                            await post({ op: 'update', id: it.id, qty: Number(editQty), price: Number(editPrice || 0) });
                            setEditing(null);
                          }}
                        >
                          حفظ
                        </button>
                        <button className="btn btn--sm btn--ghost" onClick={() => setEditing(null)}>إلغاء</button>
                      </div>
                    ) : (
                      <button
                        className="btn btn--sm btn--ghost"
                        onClick={() => {
                          setEditing(it.id);
                          setEditQty(String(it.qty));
                          setEditPrice(String(Number(it.price ?? 0)));
                        }}
                      >
                        تعديل
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
