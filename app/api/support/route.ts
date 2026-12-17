import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { text } from '@/lib/validate';

const TOPICS = ['تتبع طلب', 'استرجاع أو ضمان', 'مشكلة في الدفع', 'شكوى على تاجر'];

function ticketCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `T-${out}`;
}

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: 'لازم تدخل الأول' }, { status: 401 });

  const limit = await rateLimit(`ticket:${user.id}`, 6, 3600);
  if (!limit.ok) return NextResponse.json({ error: 'تذاكر كتير في وقت قصير. جرّب بعد شوية.' }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const topic = text(body.topic, 2, 40);
  const message = text(body.body, 5, 1000);
  if (!topic || !TOPICS.includes(topic)) return NextResponse.json({ error: 'اختار نوع الطلب' }, { status: 400 });
  if (!message) return NextResponse.json({ error: 'اكتب تفاصيل المشكلة' }, { status: 400 });

  const row = await one<{ code: string }>(
    `insert into support_tickets (code, user_id, topic, body) values ($1,$2,$3,$4) returning code`,
    [ticketCode(), user.id, topic, message],
  );
  if (!row) return NextResponse.json({ error: 'مش قادرين نفتح تذكرة' }, { status: 500 });
  return NextResponse.json({ ok: true, code: row.code });
}
