import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { int, money, text } from '@/lib/validate';

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user?.workshop_id) return NextResponse.json({ error: 'الحساب ده مش حساب ورشة' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const op = String(body.op ?? '');

  if (op === 'create') {
    const name = text(body.name, 2, 80);
    const category = text(body.category, 0, 40);
    const qty = int(body.qty, 0, 100000);
    const price = money(body.price, 0, 1_000_000);
    if (!name) return NextResponse.json({ error: 'اكتب اسم الصنف' }, { status: 400 });
    if (qty === null) return NextResponse.json({ error: 'الكمية مش صح' }, { status: 400 });
    if (price === null) return NextResponse.json({ error: 'السعر مش صح' }, { status: 400 });

    await q(
      'insert into inventory (workshop_id, name, category, qty, price) values ($1,$2,$3,$4,$5)',
      [user.workshop_id, name, category, qty, price],
    );
    return NextResponse.json({ ok: true });
  }

  if (op === 'update') {
    const id = String(body.id ?? '');
    const qty = int(body.qty, 0, 100000);
    const price = money(body.price, 0, 1_000_000);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'صنف غير معروف' }, { status: 400 });
    if (qty === null || price === null) return NextResponse.json({ error: 'بيانات غير صحيحة' }, { status: 400 });

    const row = await one<{ id: string }>(
      'update inventory set qty = $3, price = $4, updated_at = now() where id = $1 and workshop_id = $2 returning id',
      [id, user.workshop_id, qty, price],
    );
    if (!row) return NextResponse.json({ error: 'الصنف مش تابع للورشة' }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
