import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { loadListingThread } from '@/lib/listing-chat';
import { rateLimit } from '@/lib/rate-limit';
import { text } from '@/lib/validate';

type MessageRow = { id: number; body: string; sender_id: string; sender_name: string; created_at: string };

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  const thread = await loadListingThread(user, id);
  if (!thread) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const after = Number(req.nextUrl.searchParams.get('after') ?? 0);
  const rows = await q<MessageRow>(
    `select m.id, m.body, m.sender_id, u.name as sender_name, m.created_at
       from listing_messages m join users u on u.id = m.sender_id
      where m.thread_id = $1 and m.id > $2
      order by m.id asc limit 200`,
    [thread.id, Number.isFinite(after) ? after : 0],
  );

  await q('update listing_messages set read_at = now() where thread_id = $1 and sender_id <> $2 and read_at is null', [
    thread.id,
    user.id,
  ]);

  return NextResponse.json({ messages: rows });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  const { id } = await params;
  const thread = await loadListingThread(user, id);
  if (!thread) return NextResponse.json({ error: 'المحادثة مش موجودة' }, { status: 404 });

  const limit = await rateLimit(`lmsg:${user.id}`, 40, 300);
  if (!limit.ok) return NextResponse.json({ error: 'رسايل كتير في وقت قصير. استنى شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }
  const value = text(body.body, 1, 2000);
  if (!value) return NextResponse.json({ error: 'اكتب رسالة' }, { status: 400 });

  const message = await one<MessageRow>(
    `insert into listing_messages (thread_id, sender_id, body) values ($1,$2,$3)
     returning id, body, sender_id, created_at`,
    [thread.id, user.id, value],
  );
  if (!message) return NextResponse.json({ error: 'مش قادرين نحفظ الرسالة' }, { status: 500 });

  await q('update listing_threads set last_message_at = now() where id = $1', [thread.id]);
  return NextResponse.json({ message: { ...message, sender_name: user.name } });
}
