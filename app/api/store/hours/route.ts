import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { text } from '@/lib/validate';

/**
 * A store owner edits the working hours of their own store.
 * Scoped server-side to the store this account owns: the id is never taken from
 * the request, and a platform-level admin has no hours of its own to change here.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الحساب ده مش حساب صاحب محل' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const hours = text(body.hours, 0, 400);
  if (hours === null) return NextResponse.json({ error: 'المواعيد طويلة جدًا، اختصرها شوية' }, { status: 400 });

  const row = await one<{ id: string }>(
    'update stores set hours = $2 where owner_id = $1 returning id',
    [user.id, hours],
  );
  if (!row) return NextResponse.json({ error: 'مفيش متجر مربوط بحسابك' }, { status: 404 });

  return NextResponse.json({ ok: true, hours });
}
