import { NextResponse, type NextRequest } from 'next/server';
import { apiUser } from '@/lib/auth';
import { MAX_UPLOAD_BYTES, extensionFor, putImage, storageEnabled } from '@/lib/storage';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const user = await apiUser('workshop');
  if (!user) return NextResponse.json({ error: 'الرفع للإدارة بس' }, { status: 403 });
  if (!storageEnabled) {
    return NextResponse.json({ error: 'الرفع مش متظبط على السيرفر، استخدم رابط صورة' }, { status: 503 });
  }

  const limit = await rateLimit(`upload:${user.id}`, 60, 600);
  if (!limit.ok) return NextResponse.json({ error: 'رفع كتير في وقت قصير. استنى شوية.' }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'ملف غير صالح' }, { status: 400 });
  }

  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'اختار صورة' }, { status: 400 });
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'الصورة لازم تكون أقل من 6 ميجا' }, { status: 413 });
  }
  if (!extensionFor(file.type)) {
    return NextResponse.json({ error: 'الصيغة المسموحة: JPG أو PNG أو WebP' }, { status: 415 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  // Sniff the magic bytes so a renamed non-image cannot get through.
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) {
    return NextResponse.json({ error: 'الملف ده مش صورة' }, { status: 415 });
  }

  try {
    const url = await putImage(buffer, file.type);
    return NextResponse.json({ ok: true, url });
  } catch {
    return NextResponse.json({ error: 'الرفع فشل، جرّب تاني' }, { status: 502 });
  }
}
