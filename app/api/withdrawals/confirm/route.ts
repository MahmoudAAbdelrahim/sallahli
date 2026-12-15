import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الصفحة دي لصاحب المتجر' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }
  const id = String(body.id ?? '');
  const code = String(body.code ?? '').trim();
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'كود غير صحيح' }, { status: 400 });
  }

  const store = await one<{ id: string }>('select id from stores where owner_id = $1 limit 1', [user.id]);
  if (!store) return NextResponse.json({ error: 'مفيش متجر مربوط بحسابك' }, { status: 400 });

  const row = await one<{ id: string; status: string; code: string | null }>(
    'select id, status, code from withdrawals where id = $1 and store_id = $2 limit 1',
    [id, store.id],
  );
  if (!row) return NextResponse.json({ error: 'طلب السحب مش موجود' }, { status: 404 });
  if (row.status === 'completed') return NextResponse.json({ ok: true, already: true });
  if (row.code !== code) return NextResponse.json({ error: 'الكود مش مطابق' }, { status: 400 });

  await q("update withdrawals set status = 'completed', completed_at = now() where id = $1", [id]);
  return NextResponse.json({ ok: true });
}
