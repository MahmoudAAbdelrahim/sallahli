import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { oneOf } from '@/lib/validate';

/**
 * Synthetic verification only. Nothing is uploaded, stored or sent anywhere:
 * the row records which demo method was chosen, nothing else.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }
  const method = oneOf(body.method, ['face', 'id_selfie'] as const);
  if (!method) return NextResponse.json({ error: 'اختار طريقة التوثيق' }, { status: 400 });

  await q("insert into verifications (user_id, method, status, simulated) values ($1,$2,'approved_demo',true)", [user.id, method]);
  return NextResponse.json({ ok: true, status: 'approved_demo' });
}
