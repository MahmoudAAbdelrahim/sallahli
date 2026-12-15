import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { marketOpen } from '@/lib/admin';
import { listingSeller } from '@/lib/listing-chat';
import { rateLimit } from '@/lib/rate-limit';

/**
 * Opens (or re-opens) the chat between the signed-in buyer and the listing's seller.
 * One conversation per listing per buyer.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول عشان تكلّم البائع' }, { status: 401 });

  const limit = await rateLimit(`lchat:${user.id}`, 30, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'محاولات كتير. جرّب بعد شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  if (!(await marketOpen())) {
    return NextResponse.json({ error: 'السوق مقفول دلوقتي من إدارة المنصة.' }, { status: 409 });
  }

  const listingId = String(body.listing_id ?? '');
  const info = await listingSeller(listingId);
  if (!info) return NextResponse.json({ error: 'الإعلان مش موجود' }, { status: 404 });
  if (info.store_suspended) return NextResponse.json({ error: 'المتجر صاحب الإعلان موقوف دلوقتي.' }, { status: 409 });
  if (info.status !== 'active') return NextResponse.json({ error: 'الإعلان ده مش متاح دلوقتي' }, { status: 409 });
  if (!info.seller_id) {
    return NextResponse.json({ error: 'الإعلان ده مش مربوط ببائع بحساب، فمفيش حد تكلّمه من هنا.' }, { status: 409 });
  }
  if (info.seller_id === user.id) {
    return NextResponse.json({ error: 'ده إعلانك انت، الشات هنا بين البائع والمشتري.' }, { status: 400 });
  }

  const existing = await one<{ id: string }>(
    'select id from listing_threads where listing_id = $1 and buyer_id = $2 limit 1',
    [listingId, user.id],
  );
  if (existing) return NextResponse.json({ thread_id: existing.id });

  const created = await one<{ id: string }>(
    'insert into listing_threads (listing_id, buyer_id, seller_id) values ($1,$2,$3) returning id',
    [listingId, user.id, info.seller_id],
  );
  if (!created) return NextResponse.json({ error: 'مش قادرين نبدأ المحادثة' }, { status: 500 });
  return NextResponse.json({ thread_id: created.id });
}
