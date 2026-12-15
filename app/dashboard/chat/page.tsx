import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { clock, day } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الشات — صلّحلي' };

type RepairRow = {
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

type MarketRow = {
  thread_id: string;
  listing_id: string;
  title: string;
  other_name: string | null;
  last_body: string | null;
  last_at: string | null;
  unread: string;
};

export default async function ChatListPage() {
  const user = await requireUser();

  const [repair, market] = await Promise.all([
    q<RepairRow>(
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
    ),
    q<MarketRow>(
      `select t.id as thread_id, t.listing_id, l.title,
              case when t.buyer_id = $1 then s.name else b.name end as other_name,
              (select m.body from listing_messages m where m.thread_id = t.id order by m.id desc limit 1) as last_body,
              (select m.created_at from listing_messages m where m.thread_id = t.id order by m.id desc limit 1) as last_at,
              (select count(*) from listing_messages m where m.thread_id = t.id and m.sender_id <> $1 and m.read_at is null)::text as unread
         from listing_threads t
         join listings l on l.id = t.listing_id
         join users b on b.id = t.buyer_id
         join users s on s.id = t.seller_id
        where t.buyer_id = $1 or t.seller_id = $1
        order by coalesce(t.last_message_at, t.created_at) desc
        limit 60`,
      [user.id],
    ),
  ]);

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الشات</span>
        <h1 className="h2">المحادثات</h1>
        <p className="small dim">شات الصيانة مع الفني، وشات السوق بين البائع والمشتري على الإعلان.</p>
      </div>

      <div className="stack" style={{ gap: 8, marginBottom: 10 }}>
        <span className="card-title">السوق · إعلانات</span>
        <div className="list">
          {market.map((r) => (
            <Link key={r.thread_id} href={`/dashboard/messages/${r.thread_id}`} className="item item--link">
              <div className="grow">
                <div className="row between" style={{ gap: 8 }}>
                  <b className="small">{r.other_name ?? 'محادثة إعلان'}</b>
                  <span className="tiny dim">{r.last_at ? `${day(r.last_at)} ${clock(r.last_at)}` : ''}</span>
                </div>
                <div className="tiny dim">{r.title}</div>
                <div className="small" style={{ marginTop: 2 }}>{r.last_body ?? 'مفيش رسايل لسه'}</div>
              </div>
              {Number(r.unread) > 0 && <span className="badge badge--danger">{r.unread}</span>}
            </Link>
          ))}
          {market.length === 0 && (
            <div className="empty">مفيش محادثات على إعلانات لسه. افتح أي إعلان في السوق واضغط «كلّم البائع».</div>
          )}
        </div>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <span className="card-title">الصيانة · طلبات</span>
        <div className="list">
          {repair.map((r) => (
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
          {repair.length === 0 && <div className="empty">مفيش محادثات صيانة لسه. أول ما يبدأ طلب، الشات بيفتح معاه.</div>}
        </div>
      </div>
    </>
  );
}
