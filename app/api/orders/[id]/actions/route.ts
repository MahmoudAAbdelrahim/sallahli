import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { nextStatuses, type OrderStatus } from '@/lib/domain';
import { loadOrderFor } from '@/lib/orders';
import { money, oneOf, text } from '@/lib/validate';

const ALL_STATUSES: OrderStatus[] = [
  'new', 'assigned', 'inspecting', 'quoted', 'approved', 'repairing', 'ready', 'delivered', 'canceled',
];

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  const { id } = await params;
  const order = await loadOrderFor(user, id);
  if (!order) return NextResponse.json({ error: 'الطلب مش موجود أو مش بتاعك' }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const action = String(body.action ?? '');
  const note = text(body.note, 0, 200);

  if (action === 'approve') {
    if (user.role !== 'customer') return NextResponse.json({ error: 'الموافقة من العميل بس' }, { status: 403 });
    if (order.status !== 'quoted') return NextResponse.json({ error: 'مفيش عرض سعر مستني موافقة' }, { status: 409 });
    await q("update orders set status = 'approved', updated_at = now() where id = $1", [order.id]);
    await q('insert into order_events (order_id, status, note, actor_id) values ($1,$2,$3,$4)', [
      order.id, 'approved', 'وافق العميل على السعر', user.id,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (action === 'status') {
    const target = oneOf(body.status, ALL_STATUSES as readonly OrderStatus[]);
    if (!target) return NextResponse.json({ error: 'حالة غير معروفة' }, { status: 400 });

    if (user.role === 'customer') {
      const cancellable: OrderStatus[] = ['new', 'assigned', 'inspecting', 'quoted'];
      if (target !== 'canceled' || !cancellable.includes(order.status)) {
        return NextResponse.json({ error: 'مش مسموح تغيّر الحالة دي' }, { status: 403 });
      }
    } else {
      const allowed = nextStatuses(order.status);
      if (!allowed.includes(target)) {
        return NextResponse.json({ error: 'الانتقال ده مش مسموح من الحالة الحالية' }, { status: 409 });
      }
    }

    const deliveredAt = target === 'delivered' ? new Date() : null;
    await q(
      `update orders set status = $2, updated_at = now(),
              delivered_at = coalesce($3, delivered_at),
              final_total = case when $2 = 'delivered' then coalesce(final_total, quote) else final_total end
        where id = $1`,
      [order.id, target, deliveredAt],
    );
    await q('insert into order_events (order_id, status, note, actor_id) values ($1,$2,$3,$4)', [
      order.id, target, note, user.id,
    ]);

    if (target === 'delivered' && order.technician_id) {
      await q('update technicians set jobs_done = jobs_done + 1 where id = $1', [order.technician_id]);
    }
    return NextResponse.json({ ok: true, status: target });
  }

  if (action === 'quote') {
    if (user.role !== 'workshop') return NextResponse.json({ error: 'تسجيل السعر من الورشة بس' }, { status: 403 });
    const value = money(body.quote, 1, 500000);
    if (!value) return NextResponse.json({ error: 'اكتب سعر صحيح' }, { status: 400 });
    if (!['new', 'assigned', 'inspecting', 'quoted'].includes(order.status)) {
      return NextResponse.json({ error: 'الطلب عدّى مرحلة السعر' }, { status: 409 });
    }
    await q("update orders set quote = $2, status = 'quoted', updated_at = now() where id = $1", [order.id, value]);
    await q('insert into order_events (order_id, status, note, actor_id) values ($1,$2,$3,$4)', [
      order.id, 'quoted', note ?? `عرض سعر: ${value}`, user.id,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (action === 'assign') {
    if (user.role !== 'workshop') return NextResponse.json({ error: 'التعيين من الورشة بس' }, { status: 403 });
    const techId = String(body.technician_id ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(techId)) return NextResponse.json({ error: 'اختار فني' }, { status: 400 });
    const tech = await one<{ id: string; name: string }>(
      'select id, name from technicians where id = $1 and workshop_id = $2 limit 1',
      [techId, user.workshop_id],
    );
    if (!tech) return NextResponse.json({ error: 'الفني مش تابع للورشة' }, { status: 403 });

    const nextStatus = order.status === 'new' ? 'assigned' : order.status;
    await q('update orders set technician_id = $2, status = $3, updated_at = now() where id = $1', [
      order.id, tech.id, nextStatus,
    ]);
    await q('insert into order_events (order_id, status, note, actor_id) values ($1,$2,$3,$4)', [
      order.id, nextStatus, `تم تعيين ${tech.name}`, user.id,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (action === 'photo') {
    if (user.role !== 'workshop') return NextResponse.json({ error: 'الصور من الورشة بس' }, { status: 403 });
    const kind = oneOf(body.kind, ['before', 'after'] as const);
    const url = text(body.url, 3, 500);
    if (!kind || !url) return NextResponse.json({ error: 'بيانات الصورة ناقصة' }, { status: 400 });
    if (
      !/^\/img\/[\w.\-]+$/.test(url) &&
      !/^\/api\/media\/site\/[\w.\-/]+\.(jpg|png|webp)$/.test(url) &&
      !/^https:\/\/[\w.\-/]+$/.test(url)
    ) {
      return NextResponse.json({ error: 'الرابط لازم يبدأ بـ /img/ أو https://' }, { status: 400 });
    }
    await q('insert into order_photos (order_id, kind, url) values ($1,$2,$3)', [order.id, kind, url]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
