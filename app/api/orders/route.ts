import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { AREAS, DEVICES, PICKUP, orderCode } from '@/lib/domain';
import { rateLimit } from '@/lib/rate-limit';
import { oneOf, text } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  const limit = await rateLimit(`order:${user.id}`, 12, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'طلبات كتير في وقت قصير. جرّب بعد شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const deviceType = text(body.device_type, 2, 40);
  const fault = text(body.fault, 2, 80);
  const deviceOk = DEVICES.some((d) => d.name === deviceType);
  if (!deviceType || !deviceOk) return NextResponse.json({ error: 'اختار نوع الجهاز' }, { status: 400 });
  if (!fault) return NextResponse.json({ error: 'اكتب العطل' }, { status: 400 });

  const pickup = oneOf(body.pickup, PICKUP.map((p) => p.key) as readonly ('home' | 'center' | 'office')[]);
  if (!pickup) return NextResponse.json({ error: 'اختار طريقة الاستلام' }, { status: 400 });
  const area = oneOf(body.area, AREAS);
  if (!area) return NextResponse.json({ error: 'اختار المنطقة' }, { status: 400 });

  const brand = text(body.brand, 0, 40);
  const model = text(body.model, 0, 40);
  const notes = text(body.notes, 0, 600);
  const address = pickup === 'home' ? text(body.address, 0, 160) : null;
  const slot = text(body.slot, 0, 40);

  const workshop = await one<{ id: string }>('select id from workshops order by created_at limit 1');
  const code = orderCode();

  const order = await one<{ id: string }>(
    `insert into orders (code, customer_id, workshop_id, device_type, brand, model, fault, notes, pickup, area, address, pickup_slot, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'new') returning id`,
    [code, user.id, workshop?.id ?? null, deviceType, brand, model, fault, notes, pickup, area, address, slot],
  );
  if (!order) return NextResponse.json({ error: 'مش قادرين نسجّل الطلب' }, { status: 500 });

  await q('insert into order_events (order_id, status, note, actor_id) values ($1, $2, $3, $4)', [
    order.id,
    'new',
    'تم استلام الطلب',
    user.id,
  ]);
  await q(
    `insert into threads (order_id, customer_id, workshop_id) values ($1, $2, $3)`,
    [order.id, user.id, workshop?.id ?? null],
  );

  return NextResponse.json({ ok: true, id: order.id, code });
}
