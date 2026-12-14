import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';

const endpoint = process.env.S3_ENDPOINT;
const region = process.env.S3_REGION ?? 'us-east-2';
const bucket = process.env.S3_BUCKET;
const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

export const storageEnabled = Boolean(endpoint && bucket && accessKeyId && secretAccessKey);

let client: S3Client | null = null;

export function s3(): S3Client {
  if (!storageEnabled) throw new Error('object storage is not configured');
  if (!client) {
    client = new S3Client({
      endpoint,
      region,
      forcePathStyle: true,
      credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
    });
  }
  return client;
}

export function bucketName(): string {
  return bucket!;
}

const ALLOWED = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

export const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

export function extensionFor(contentType: string): string | null {
  return ALLOWED.get(contentType) ?? null;
}

/** Stores an image and returns the app URL that serves it back. */
export async function putImage(body: Buffer, contentType: string): Promise<string> {
  const ext = extensionFor(contentType);
  if (!ext) throw new Error('unsupported image type');
  const key = `site/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
  );
  return `/api/media/${key}`;
}

export async function getImage(key: string) {
  const res = await s3().send(new GetObjectCommand({ Bucket: bucketName(), Key: key }));
  const bytes = res.Body ? await res.Body.transformToByteArray() : new Uint8Array();
  return { body: Buffer.from(bytes), contentType: res.ContentType ?? 'application/octet-stream' };
}
