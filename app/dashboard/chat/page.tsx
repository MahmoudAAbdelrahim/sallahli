import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { clock, day } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الشات — صلّحلي' };

type Row = {
  thread_id: string;
  order_id: string;
  code: string;
  device_type: string;
  fault: string;
  other_name: string | null;
  last_body: string | null;
  last_at: string | null;
  unread: string;
};

export default async function ChatListPage() {
  const user = await requireUser();
  const rows = await q<Row>(
    `select th.id as thread_id, o.id as order_id, o.code, o.device_type, o.fault,
            case when $2 = 'customer' then t.name else c.name end as other_name,
            (select m.body from messages m where m.thread_id = th.id order by m.id desc limit 1) as last_body,
            (select m.created_at from messages m where m.thread_id = th.id order by m.id desc limit 1) as last_at,
            (select count(*) from messages m where m.thread_id = th.id and m.sender_id <> $1 and m.read_at is null)::text as unread
       from threads th
       join orders o on o.id = th.order_id
       left join users c on c.id = o.customer_id
       left join technicians t on t.id = o.technician_id
      where ($2 = 'customer' and o.customer_id = $1) or ($2 = 'workshop' and o.workshop_id = $3)
      order by coalesce((select m.created_at from messages m where m.thread_id = th.id order by m.id desc limit 1), th.created_at) desc
      limit 60`,
    [user.id, user.role, user.workshop_id],
  );

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الشات</span>
        <h1 className="h2">المحادثات</h1>
        <p className="small dim">كل محادثة مرتبطة بطلب، ومحفوظة على السيرفر.</p>
      </div>
      <div className="list">
        {rows.map((r) => (
          <Link key={r.thread_id} href={`/dashboard/orders/${r.order_id}#chat`} className="item item--link">
            <div className="grow">
              <div className="row between" style={{ gap: 8 }}>
                <b className="small">{r.other_name ?? 'محادثة الطلب'}</b>
                <span className="tiny dim">{r.last_at ? `${day(r.last_at)} ${clock(r.last_at)}` : ''}</span>
              </div>
              <div className="tiny dim">{r.device_type} · {r.fault} · {r.code}</div>
              <div className="small" style={{ marginTop: 2 }}>{r.last_body ?? 'مفيش رسايل لسه'}</div>
            </div>
            {Number(r.unread) > 0 && <span className="badge badge--danger">{r.unread}</span>}
          </Link>
        ))}
        {rows.length === 0 && <div className="empty">مفيش محادثات لسه. أول ما يبدأ طلب، الشات بيفتح معاه.</div>}
      </div>
    </>
  );
}
