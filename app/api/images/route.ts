import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { text } from '@/lib/validate';

const SLOT_RE = /^(listing:[0-9a-f-]{36}|[a-z0-9_]{2,40})$/i;

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الحساب ده مش حساب ورشة' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const slot = String(body.slot ?? '');
  const url = text(body.url, 3, 500);
  const alt = text(body.alt, 0, 160) ?? '';

  if (!SLOT_RE.test(slot)) return NextResponse.json({ error: 'خانة صورة غير معروفة' }, { status: 400 });
  if (!url) return NextResponse.json({ error: 'اكتب رابط الصورة' }, { status: 400 });
  const allowed =
    /^\/img\/[\w.\-]+$/.test(url) ||
    /^\/api\/media\/site\/[\w.\-/]+\.(jpg|png|webp)$/.test(url) ||
    /^https:\/\/[\w.\-/=%?&]+$/.test(url);
  if (!allowed) {
    return NextResponse.json({ error: 'الرابط لازم يبدأ بـ /img/ أو https://' }, { status: 400 });
  }

  if (slot.startsWith('listing:')) {
    const listingId = slot.slice('listing:'.length);
    const row = await one<{ id: string }>(
      'update listings set image_url = $2 where id = $1 returning id',
      [listingId, url],
    );
    if (!row) return NextResponse.json({ error: 'الإعلان مش موجود' }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  const group = await one<{ group_name: string | null }>('select group_name from site_images where slot = $1', [slot]);
  await q(
    `insert into site_images (slot, url, alt, group_name) values ($1,$2,$3,$4)
     on conflict (slot) do update set url = excluded.url, alt = excluded.alt, updated_at = now()`,
    [slot, url, alt, group?.group_name ?? 'عام'],
  );
  return NextResponse.json({ ok: true });
}
