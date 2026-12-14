import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import type { OrderStatus } from '@/lib/domain';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الطلبات — صلّحلي' };

type Row = {
  id: string;
  code: string;
  device_type: string;
  fault: string;
  status: OrderStatus;
  quote: string | null;
  final_total: string | null;
  created_at: string;
  customer_name: string | null;
  technician_name: string | null;
};

const FILTERS: { key: string; label: string; statuses?: OrderStatus[] }[] = [
  { key: 'open', label: 'الشغّالة', statuses: ['new', 'assigned', 'inspecting', 'quoted', 'approved', 'repairing', 'ready'] },
  { key: 'all', label: 'الكل' },
  { key: 'delivered', label: 'اتسلّم', statuses: ['delivered'] },
  { key: 'canceled', label: 'ملغي', statuses: ['canceled'] },
];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const user = await requireUser();
  const { f } = await searchParams;
  const filter = FILTERS.find((x) => x.key === f) ?? FILTERS[0];

  const params: unknown[] = [];
  let where = '';
  if (user.role === 'customer') {
    params.push(user.id);
    where = 'o.customer_id = $1';
  } else {
    params.push(user.workshop_id);
    where = 'o.workshop_id = $1';
  }
  if (filter.statuses) {
    params.push(filter.statuses);
    where += ` and o.status = any($${params.length})`;
  }

  const rows = await q<Row>(
    `select o.id, o.code, o.device_type, o.fault, o.status, o.quote, o.final_total, o.created_at,
            c.name as customer_name, t.name as technician_name
       from orders o
       left join users c on c.id = o.customer_id
       left join technicians t on t.id = o.technician_id
      where ${where}
      order by o.created_at desc
      limit 100`,
    params,
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">{user.role === 'workshop' ? 'الإدارة' : 'حسابي'}</span>
        <h1 className="h2">{user.role === 'workshop' ? 'طلبات المحل' : 'طلباتي'}</h1>
      </div>

      <div className="pill-row" style={{ marginBottom: 14 }}>
        {FILTERS.map((x) => (
          <Link key={x.key} href={`/dashboard/orders?f=${x.key}`} className={`chip${filter.key === x.key ? ' chip--on' : ''}`}>
            {x.label}
          </Link>
        ))}
      </div>

      <div className="list">
        {rows.map((o) => (
          <Link key={o.id} href={`/dashboard/orders/${o.id}`} className="item item--link">
            <div className="grow">
              <b className="small">{o.device_type} · {o.fault}</b>
              <div className="tiny dim">
                {o.code} · {when(o.created_at)}
                {user.role === 'workshop' ? ` · ${o.customer_name ?? 'عميل'}` : o.technician_name ? ` · ${o.technician_name}` : ''}
              </div>
            </div>
            <span className="small num dim">{o.final_total ? egp(o.final_total) : o.quote ? egp(o.quote) : ''}</span>
            <StatusBadge status={o.status} />
          </Link>
        ))}
        {rows.length === 0 && <div className="empty">مفيش طلبات في القسم ده.</div>}
      </div>
    </>
  );
}
