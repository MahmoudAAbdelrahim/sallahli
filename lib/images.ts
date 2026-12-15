import { q } from './db';

export type ImageSlotRow = { slot: string; url: string; alt: string; group: string };

export const DEFAULT_IMAGES: ImageSlotRow[] = [
  { slot: 'hero_main', url: '/img/hero-tech.jpg', alt: 'فني بيفحص موبايل في الورشة', group: 'الرئيسية' },
  { slot: 'about_workshop', url: '/img/shop-interior.jpg', alt: 'محل صيانة أجهزة من الداخل', group: 'الرئيسية' },
  { slot: 'service_screen', url: '/img/bench-repair.jpg', alt: 'تغيير شاشة موبايل على طاولة الفحص', group: 'الخدمات' },
  { slot: 'service_battery', url: '/img/listing-battery.jpg', alt: 'بطارية موبايل أصلية', group: 'الخدمات' },
  { slot: 'service_water', url: '/img/soldering.jpg', alt: 'تنظيف بوردة بعد دخول مية', group: 'الخدمات' },
  { slot: 'service_laptop', url: '/img/laptop-repair.jpg', alt: 'صيانة لابتوب من الداخل', group: 'الخدمات' },
  { slot: 'team_1', url: '/img/tech-1.jpg', alt: 'فني صيانة', group: 'الفريق' },
  { slot: 'team_2', url: '/img/tech-2.jpg', alt: 'فني صيانة', group: 'الفريق' },
  { slot: 'team_3', url: '/img/tech-laptop.jpg', alt: 'فني صيانة لابتوب', group: 'الفريق' },
  { slot: 'cta_banner', url: '/img/workbench-tools.jpg', alt: 'أدوات صيانة على طاولة العمل', group: 'الرئيسية' },
  { slot: 'howto_video', url: '/img/shop-interior.jpg', alt: 'مكان فيديو شرح استخدام الموقع', group: 'الشرح' },
];

export async function getImages(): Promise<Record<string, { url: string; alt: string }>> {
  const map: Record<string, { url: string; alt: string }> = {};
  for (const row of DEFAULT_IMAGES) map[row.slot] = { url: row.url, alt: row.alt };
  try {
    const rows = await q<{ slot: string; url: string; alt: string | null }>(
      'select slot, url, alt from site_images',
    );
    for (const row of rows) map[row.slot] = { url: row.url, alt: row.alt ?? map[row.slot]?.alt ?? '' };
  } catch {
    // fresh database: fall back to the bundled defaults
  }
  return map;
}

export async function getImageRows(): Promise<ImageSlotRow[]> {
  const rows = await q<{ slot: string; url: string; alt: string | null; group_name: string | null }>(
    'select slot, url, alt, group_name from site_images order by group_name, slot',
  );
  return rows.map((r) => ({ slot: r.slot, url: r.url, alt: r.alt ?? '', group: r.group_name ?? 'عام' }));
}
