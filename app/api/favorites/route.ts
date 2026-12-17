import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const listingId = String(body.listing_id ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) return NextResponse.json({ error: 'إعلان غير معروف' }, { status: 400 });

  const existing = await one<{ id: string }>(
    'select id from favorites where user_id = $1 and listing_id = $2 limit 1',
    [user.id, listingId],
  );
  if (existing) {
    await one('delete from favorites where id = $1 returning id', [existing.id]);
    return NextResponse.json({ ok: true, favorited: false });
  }

  const listing = await one<{ price: string }>('select price from listings where id = $1 and status = $2 limit 1', [
    listingId,
    'active',
  ]);
  if (!listing) return NextResponse.json({ error: 'الإعلان مش متاح' }, { status: 400 });

  await one('insert into favorites (user_id, listing_id, price_at_add) values ($1,$2,$3) returning id', [
    user.id,
    listingId,
    listing.price,
  ]);
  return NextResponse.json({ ok: true, favorited: true });
}
