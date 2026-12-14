import ImageAdmin, { type ImageRow } from '@/components/ImageAdmin';
import { requireUser } from '@/lib/auth';
import { getImageRows } from '@/lib/images';
import { storageEnabled } from '@/lib/storage';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'صور الموقع — الورشة' };

export default async function ImagesPage() {
  await requireUser('workshop');
  const rows = await getImageRows();
  const listings = await q<{ id: string; title: string; image_url: string | null }>(
    'select id, title, image_url from listings order by created_at',
  );
  const all: ImageRow[] = [
    ...rows,
    ...listings.map((l) => ({
      slot: `listing:${l.id}`,
      url: l.image_url ?? '/img/listing-phone.jpg',
      alt: l.title,
      group: 'صور السوق',
      label: `صورة إعلان: ${l.title}`,
    })),
  ];

  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الإدارة</span>
        <h1 className="h2">صور الموقع</h1>
        <p className="small dim">كل صورة في الموقع بتتغير من هنا، والتغيير بيظهر فورًا.</p>
      </div>
      <ImageAdmin rows={all} canUpload={storageEnabled} />
    </>
  );
}
