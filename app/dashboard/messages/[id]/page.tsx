import Link from 'next/link';
import { notFound } from 'next/navigation';
import ChatPanel, { type ChatMessage } from '@/components/ChatPanel';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';
import { loadListingThread } from '@/lib/listing-chat';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'محادثة جهاز — صلّحلي' };

export default async function ListingThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const thread = await loadListingThread(user, id);
  if (!thread) notFound();

  const messages = await q<ChatMessage>(
    `select m.id, m.body, m.sender_id, u.name as sender_name, m.created_at
       from listing_messages m join users u on u.id = m.sender_id
      where m.thread_id = $1 order by m.id asc limit 300`,
    [thread.id],
  );

  const iAmBuyer = thread.buyer_id === user.id;
  const other = iAmBuyer ? thread.seller_name : thread.buyer_name;
  const available = thread.status === 'active';

  return (
    <>
      <div className="dash-head">
        <Link className="small dim" href="/dashboard/chat">→ كل المحادثات</Link>
        <div className="row between" style={{ gap: 8 }}>
          <div className="stack" style={{ gap: 2 }}>
            <h1 className="h2" style={{ fontSize: 22 }}>{other}</h1>
            <span className="small dim">{iAmBuyer ? 'البائع' : 'المشتري'} · شات على إعلان</span>
          </div>
          {available ? (
            <span className="badge badge--ok">الإعلان متاح</span>
          ) : (
            <span className="badge badge--muted">الإعلان مش متاح</span>
          )}
        </div>
      </div>

      <div className="stack" style={{ gap: 14 }}>
        <Link href={`/market/${thread.listing_id}`} className="card row" style={{ gap: 12 }}>
          {thread.image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img className="thumb" src={thread.image_url} alt="" />
          ) : (
            <div className="thumb" style={{ background: 'var(--bg-soft)' }} />
          )}
          <div className="grow stack" style={{ gap: 2 }}>
            <b className="small">{thread.listing_title}</b>
            <span className="tiny dim num">{egp(thread.price)}</span>
          </div>
          <span className="tiny dim">صفحة الإعلان</span>
        </Link>

        <div className="card stack" style={{ gap: 10 }}>
          <div className="row between">
            <span className="card-title">المحادثة</span>
            <span className="tiny dim">بتتحدّث تلقائي</span>
          </div>
          <ChatPanel
            endpoint={`/api/listing-chat/${thread.id}/messages`}
            meId={user.id}
            initial={messages}
            canWrite
            emptyHint="ابدأ بسؤال البائع عن حالة الجهاز أو الضمان أو مكان الاستلام."
          />
        </div>

        <p className="tiny dim">
          الشات ده بينك وبين {other} على الإعلان نفسه، ومحفوظ على السيرفر. الدفع لسه بيتم عن طريق المنصة زي المعتاد.
        </p>
      </div>
    </>
  );
}
