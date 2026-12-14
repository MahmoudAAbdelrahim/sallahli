import { one } from './db';
import type { SessionUser } from './auth';
import type { OrderStatus } from './domain';

export type OrderAccess = {
  id: string;
  code: string;
  customer_id: string;
  workshop_id: string | null;
  technician_id: string | null;
  status: OrderStatus;
  quote: string | null;
  thread_id: string | null;
};

/**
 * Loads an order only if this session is allowed to see it.
 * Customers get their own orders; a workshop gets its own orders. Anything else is null.
 */
export async function loadOrderFor(user: SessionUser, id: string): Promise<OrderAccess | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const row = await one<OrderAccess>(
    `select o.id, o.code, o.customer_id, o.workshop_id, o.technician_id, o.status, o.quote,
            (select id from threads th where th.order_id = o.id limit 1) as thread_id
       from orders o
      where o.id = $1
        and (($2 = 'customer' and o.customer_id = $3) or ($2 = 'workshop' and o.workshop_id = $4))
      limit 1`,
    [id, user.role, user.id, user.workshop_id],
  );
  return row;
}
