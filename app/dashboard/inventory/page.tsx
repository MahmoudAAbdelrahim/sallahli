import InventoryManager, { type InventoryItem } from '@/components/InventoryManager';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'المخزون — الورشة' };

export default async function InventoryPage() {
  const user = await requireUser('workshop');
  const items = await q<InventoryItem>(
    'select id, name, category, sku, qty, cost, price, image_url from inventory where workshop_id = $1 order by created_at desc',
    [user.workshop_id],
  );
  const value = items.reduce((sum, i) => sum + Number(i.price ?? 0) * i.qty, 0);
  const low = items.filter((i) => i.qty <= 2).length;

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الإدارة</span>
        <h1 className="h2">المخزون</h1>
        <p className="small dim">قطع الغيار والإكسسوارات اللي عندك في المحل.</p>
      </div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <div className="stat"><b className="num">{items.length}</b><span>صنف</span></div>
        <div className="stat"><b className="num">{egp(value)}</b><span>قيمة المخزون</span></div>
        <div className="stat"><b className="num">{low}</b><span>أصناف قرب تخلص</span></div>
      </div>
      <InventoryManager items={items} />
    </>
  );
}
