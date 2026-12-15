import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { text } from '@/lib/validate';

/**
 * A customer or store owner reports a listing or a store. The report carries the
 * reason the reporter wrote, so moderation works from reports instead of the
 * platform admin reading private chats.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول عشان تبعت بلاغ' }, { status: 401 });

  const limit = await rateLimit(`report:${user.id}`, 10, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'بلاغات كتير في وقت قصير. استنى شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const targetType = String(body.target_type ?? '');
  const targetId = String(body.target_id ?? '');
  const reason = text(body.reason, 5, 500);
  if (!['listing', 'store'].includes(targetType)) {
    return NextResponse.json({ error: 'نوع البلاغ غير معروف' }, { status: 400 });
  }
  if (!/^[0-9a-f-]{36}$/i.test(targetId)) return NextResponse.json({ error: 'الهدف غير معروف' }, { status: 400 });
  if (!reason) return NextResponse.json({ error: 'اكتب سبب البلاغ (5 حروف على الأقل)' }, { status: 400 });

  const row = await one<{ id: string }>(
    `insert into reports (reporter_id, target_type, target_id, reason) values ($1,$2,$3,$4) returning id`,
    [user.id, targetType, targetId, reason],
  );
  if (!row) return NextResponse.json({ error: 'مش قادرين نسجل البلاغ' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
