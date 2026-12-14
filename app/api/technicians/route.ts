import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { cleanPhone, text } from '@/lib/validate';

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
    const name = text(body.name, 3, 60);
    const specialty = text(body.specialty, 0, 40);
    const rawPhone = String(body.phone ?? '').trim();
    const phone = rawPhone ? cleanPhone(rawPhone) : null;
    if (!name) return NextResponse.json({ error: 'اكتب اسم الفني' }, { status: 400 });
    if (rawPhone && !phone) return NextResponse.json({ error: 'رقم الموبايل مش صح' }, { status: 400 });

    await q('insert into technicians (workshop_id, name, specialty, phone) values ($1,$2,$3,$4)', [
      user.workshop_id, name, specialty, phone,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (op === 'toggle') {
    const id = String(body.id ?? '');
    const active = Boolean(body.active);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'فني غير معروف' }, { status: 400 });
    const row = await one<{ id: string }>(
      'update technicians set active = $3 where id = $1 and workshop_id = $2 returning id',
      [id, user.workshop_id, active],
    );
    if (!row) return NextResponse.json({ error: 'الفني مش تابع للورشة' }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
