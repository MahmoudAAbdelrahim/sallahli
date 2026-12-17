import Link from 'next/link';
import { notFound } from 'next/navigation';
import ChatPanel, { type ChatMessage } from '@/components/ChatPanel';
import OrderActions from '@/components/OrderActions';
import { ORDER_STEPS } from '@/lib/demo';
import OrderPhotos from '@/components/OrderPhotos';
import StatusBadge from '@/components/StatusBadge';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { STATUS_FLOW, STATUS_HINT, STATUS_LABEL, progressPercent, type OrderStatus } from '@/lib/domain';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';

type OrderRow = {
  id: string;
  code: string;
  customer_id: string;
  workshop_id: string | null;
  technician_id: string | null;
  device_type: string;
  brand: string | null;
  model: string | null;
  fault: string;
  notes: string | null;
  pickup: string | null;
  area: string | null;
  address: string | null;
  status: OrderStatus;
  quote: string | null;
  final_total: string | null;
  warranty_months: number;
  created_at: string;
  delivered_at: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  technician_name: string | null;
  thread_id: string | null;
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const rows = await q<OrderRow>(
    `select o.*, c.name as customer_name, c.phone as customer_phone, t.name as technician_name,
            (select id from threads th where th.order_id = o.id limit 1) as thread_id
       from orders o
       left join users c on c.id = o.customer_id
       left join technicians t on t.id = o.technician_id
      where o.id = $1
      limit 1`,
    [id],
  );
  const order = rows[0];
  if (!order) notFound();

  // Server-side authorization: the customer who owns it, or the workshop that owns it.
  const allowed =
    (user.role === 'customer' && order.customer_id === user.id) ||
    (user.role === 'workshop' && order.workshop_id && order.workshop_id === user.workshop_id);
  if (!allowed) notFound();

  const [events, messages, photos, techs] = await Promise.all([
    q<{ status: OrderStatus; note: string | null; created_at: string }>(
      'select status, note, created_at from order_events where order_id = $1 order by created_at asc',
      [id],
    ),
    order.thread_id
      ? q<ChatMessage>(
          `select m.id, m.body, m.sender_id, u.name as sender_name, m.created_at
             from messages m join users u on u.id = m.sender_id
            where m.thread_id = $1 order by m.id asc limit 300`,
          [order.thread_id],
        )
      : Promise.resolve([] as ChatMessage[]),
    q<{ kind: string; url: string }>('select kind, url from order_photos where order_id = $1 order by id', [id]),
    user.role === 'workshop'
      ? q<{ id: string; name: string }>('select id, name from technicians where workshop_id = $1 order by name', [user.workshop_id])
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  const closed = ['delivered', 'canceled'].includes(order.status);

  return (
    <>
      <div className="dash-head">
        <Link className="small dim" href="/dashboard/orders">→ كل الطلبات</Link>
        <div className="row between" style={{ gap: 8 }}>
          <div className="stack" style={{ gap: 2 }}>
            <h1 className="h2" style={{ fontSize: 24 }}>{order.device_type} · {order.fault}</h1>
            <span className="small dim mono">{order.code}</span>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="dash-grid dash-grid--2">
        <div className="stack" style={{ gap: 14 }}>
          <div className="card stack" style={{ gap: 10 }}>
            <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 999 }}>
              <div style={{ height: 8, width: `${progressPercent(order.status)}%`, background: 'var(--violet)', borderRadius: 999 }} />
            </div>
            <p className="small muted">{STATUS_HINT[order.status]}</p>
            <div className="tl-h">
              {ORDER_STEPS.map((step, i) => {
                const currentIdx =
                  order.status === 'delivered' ? 3 : ['ready', 'repairing', 'approved'].includes(order.status) ? 2 : 1;
                return (
                  <div key={step} className={`tl-h-step${i < currentIdx ? ' tl-h-step--done' : i === currentIdx ? ' tl-h-step--now' : ''}`}>
                    <span className="tl-h-dot" />
                    <b>{step}</b>
                  </div>
                );
              })}
            </div>
            <div className="kv"><span>الجهاز</span><b>{order.brand ?? ''} {order.model ?? ''} · {order.device_type}</b></div>
            <div className="kv"><span>الاستلام</span><b>{order.pickup === 'home' ? `من البيت · ${order.area ?? ''}` : order.pickup === 'center' ? 'تسليم في المركز' : 'من المكتب'}</b></div>
            {order.address && <div className="kv"><span>العنوان</span><b>{order.address}</b></div>}
            {order.notes && <div className="kv"><span>ملاحظات</span><b>{order.notes}</b></div>}
            <div className="kv"><span>الفني</span><b>{order.technician_name ?? 'لسه بيتعين'}</b></div>
            <div className="kv"><span>السعر</span><b>{order.final_total ? egp(order.final_total) : order.quote ? `${egp(order.quote)} (بانتظار الموافقة)` : 'بعد الفحص'}</b></div>
            <div className="kv"><span>الضمان</span><b>{order.warranty_months} شهور</b></div>
            <div className="kv"><span>تاريخ الطلب</span><b>{when(order.created_at)}</b></div>
            {user.role === 'workshop' && (
              <div className="kv"><span>العميل</span><b>{order.customer_name} · {order.customer_phone}</b></div>
            )}
          </div>

          <OrderActions
            orderId={order.id}
            role={user.role === 'workshop' ? 'workshop' : 'customer'}
            status={order.status}
            technicians={techs}
            technicianId={order.technician_id}
          />

          <div className="card stack" style={{ gap: 8 }}>
            <span className="card-title">الدفع</span>
            <div className="kv"><span>سعر الإصلاح</span><b className="num">{order.final_total ? egp(order.final_total) : order.quote ? egp(order.quote) : 'بعد الفحص'}</b></div>
            <div className="kv"><span>طريقة الدفع</span><b>{order.pickup === 'home' ? 'عند الاستلام' : 'في المركز'}</b></div>
            <div className="kv">
              <span>الحالة</span>
              <b>{order.status === 'delivered' ? 'اتسلّم' : 'لسه مش مدفوع'}</b>
            </div>
            <span className="tiny dim">مفيش أي تحصيل فلوس حقيقي في النسخة التجريبية.</span>
            {order.status === 'delivered' && (
              <div className="row wrap" style={{ gap: 8 }}>
                <Link className="btn btn--sm btn--ghost" href={`/inspection/${order.code}`}>شهادة الفحص</Link>
                <Link className="btn btn--sm btn--ghost" href={`/rate/${order.code}`}>قيّم التجربة</Link>
              </div>
            )}
          </div>

          <OrderPhotos orderId={order.id} photos={photos} canUpload={user.role === 'workshop'} />
        </div>

        <div className="stack" style={{ gap: 14 }}>
          <div className="card stack" style={{ gap: 10 }} id="chat">
            <div className="row between">
              <span className="card-title">الشات مع {user.role === 'customer' ? 'الفني' : 'العميل'}</span>
              <span className="tiny dim">بيتحدّث تلقائي</span>
            </div>
            <ChatPanel
              endpoint={`/api/orders/${order.id}/messages`}
              meId={user.id}
              initial={messages}
              canWrite={!closed}
              emptyHint="لسه مفيش رسايل. اسأل عن أي حاجة في الطلب من هنا."
            />
          </div>

          <div className="card stack" style={{ gap: 10 }}>
            <span className="card-title">سجل الطلب</span>
            <div className="timeline">
              {STATUS_FLOW.map((s) => {
                const hit = events.find((e) => e.status === s);
                const currentIdx = STATUS_FLOW.indexOf(order.status);
                const idx = STATUS_FLOW.indexOf(s);
                const state = hit ? 'done' : idx === currentIdx ? 'now' : 'todo';
                return (
                  <div key={s} className={`tl-item tl-item--${state}`}>
                    <div className="tl-rail"><span className="tl-dot" /><span className="tl-line" /></div>
                    <div className="tl-body">
                      <b style={{ fontSize: 14 }} className={hit || idx === currentIdx ? '' : 'dim'}>{STATUS_LABEL[s]}</b>
                      {hit && <div className="tiny dim">{when(hit.created_at)}{hit.note ? ` · ${hit.note}` : ''}</div>}
                    </div>
                  </div>
                );
              })}
              {order.status === 'canceled' && <p className="small" style={{ color: 'var(--danger)' }}>الطلب ملغي</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
