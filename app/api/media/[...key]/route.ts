import { NextResponse, type NextRequest } from 'next/server';
import { getImage, storageEnabled } from '@/lib/storage';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  if (!storageEnabled) return new NextResponse('storage not configured', { status: 503 });
  const { key } = await params;
  const path = key.join('/');
  if (!/^site\/[0-9]{4}-[0-9]{2}-[0-9]{2}\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)) {
    return new NextResponse('not found', { status: 404 });
  }
  try {
    const { body, contentType } = await getImage(path);
    return new NextResponse(new Uint8Array(body), {
      headers: {
        'content-type': contentType,
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    });
  } catch {
    return new NextResponse('not found', { status: 404 });
  }
}
