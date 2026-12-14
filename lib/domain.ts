export type OrderStatus =
  | 'new'
  | 'assigned'
  | 'inspecting'
  | 'quoted'
  | 'approved'
  | 'repairing'
  | 'ready'
  | 'delivered'
  | 'canceled';

export const STATUS_FLOW: OrderStatus[] = [
  'new',
  'assigned',
  'inspecting',
  'quoted',
  'approved',
  'repairing',
  'ready',
  'delivered',
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'طلب جديد',
  assigned: 'تم تعيين فني',
  inspecting: 'قيد الفحص',
  quoted: 'بانتظار موافقتك',
  approved: 'تمت الموافقة',
  repairing: 'جاري الإصلاح',
  ready: 'جاهز للتسليم',
  delivered: 'تم التسليم',
  canceled: 'ملغي',
};

export const STATUS_TONE: Record<OrderStatus, 'muted' | 'info' | 'warn' | 'ok' | 'danger'> = {
  new: 'info',
  assigned: 'info',
  inspecting: 'warn',
  quoted: 'warn',
  approved: 'info',
  repairing: 'warn',
  ready: 'ok',
  delivered: 'ok',
  canceled: 'danger',
};

export const STATUS_HINT: Record<OrderStatus, string> = {
  new: 'وصلنا طلبك، وفي انتظار تعيين الفني.',
  assigned: 'الفني مستلم الطلب وهيمر عليك أو تستلم الجهاز في المركز.',
  inspecting: 'الفني بيفحص الجهاز ويحدد السعر النهائي.',
  quoted: 'السعر النهائي جاهز. راجع العرض ووافق عليه من الشات.',
  approved: 'وافقت على السعر، والشغل بدأ.',
  repairing: 'جاري الإصلاح. هنبلغك أول ما يخلص.',
  ready: 'الجهاز جاهز. بنتفق على التسليم.',
  delivered: 'تم التسليم. الضمان شغّال من تاريخ الاستلام.',
  canceled: 'الطلب ملغي.',
};

export const DEVICES = [
  { key: 'phone', name: 'موبايل', faults: ['شاشة مكسورة', 'بطارية ضعيفة', 'مش بيشحن', 'لوحة أو بوردة', 'سوفت وير', 'دخل ماية'] },
  { key: 'laptop', name: 'لابتوب', faults: ['شاشة مكسورة', 'بطارية ضعيفة', 'كيبورد', 'هارد أو SSD', 'سخونة وتبريد', 'مش بيفتح'] },
  { key: 'tablet', name: 'تابلت', faults: ['شاشة مكسورة', 'بطارية ضعيفة', 'مش بيشحن', 'سوفت وير'] },
  { key: 'monitor', name: 'شاشة كمبيوتر', faults: ['مش بيفتح', 'لوحة أو بوردة', 'كابل أو كونفرتر'] },
  { key: 'appliance', name: 'جهاز منزلي', faults: ['لوحة أو بوردة', 'تسريب', 'موتور', 'صيانة عامة'] },
] as const;

export const AREAS = ['الحي الأول', 'الحي الثاني', 'الوليدية', 'الأربعين', 'الزهراء', 'المعلمين'];

export const PICKUP = [
  { key: 'home', name: 'استلام من البيت', fee: 25 },
  { key: 'center', name: 'تسليم في المركز', fee: 0 },
  { key: 'office', name: 'استلام من المكتب', fee: 0 },
] as const;

export const PRICE_GUIDE: { device: string; faults: { name: string; min: number; max: number }[] }[] = [
  { device: 'موبايل', faults: [
    { name: 'شاشة', min: 900, max: 1400 },
    { name: 'بطارية', min: 450, max: 700 },
    { name: 'مش بيشحن', min: 300, max: 600 },
    { name: 'بوردة', min: 600, max: 1200 },
    { name: 'سوفت وير', min: 200, max: 350 },
    { name: 'دخل ماية', min: 400, max: 900 },
  ] },
  { device: 'لابتوب', faults: [
    { name: 'شاشة', min: 1500, max: 2600 },
    { name: 'بطارية', min: 900, max: 1500 },
    { name: 'كيبورد', min: 700, max: 1200 },
    { name: 'هارد أو SSD', min: 800, max: 1600 },
    { name: 'تبريد', min: 400, max: 800 },
    { name: 'مش بيفتح', min: 350, max: 700 },
  ] },
  { device: 'تابلت', faults: [
    { name: 'شاشة', min: 1100, max: 1900 },
    { name: 'بطارية', min: 600, max: 950 },
    { name: 'مش بيشحن', min: 350, max: 650 },
    { name: 'سوفت وير', min: 200, max: 350 },
  ] },
  { device: 'شاشة كمبيوتر', faults: [
    { name: 'مش بيفتح', min: 500, max: 900 },
    { name: 'بوردة', min: 900, max: 1800 },
    { name: 'كابل', min: 200, max: 400 },
  ] },
  { device: 'جهاز منزلي', faults: [
    { name: 'بوردة', min: 700, max: 1500 },
    { name: 'تسريب', min: 400, max: 900 },
    { name: 'موتور', min: 900, max: 1800 },
    { name: 'صيانة عامة', min: 300, max: 600 },
  ] },
];

export function nextStatuses(current: OrderStatus): OrderStatus[] {
  const i = STATUS_FLOW.indexOf(current);
  if (current === 'canceled' || current === 'delivered') return [];
  if (current === 'quoted') return ['approved', 'canceled'];
  const next = STATUS_FLOW[i + 1];
  return next ? [next, 'canceled'] : [];
}

export function progressPercent(status: OrderStatus): number {
  const i = STATUS_FLOW.indexOf(status);
  if (i < 0) return 0;
  return Math.round(((i + 1) / STATUS_FLOW.length) * 100);
}

export function orderCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SLH-${out}`;
}

export function estimateFor(deviceName: string, fault: string): { min: number; max: number } | null {
  const row = PRICE_GUIDE.find((d) => d.device === deviceName);
  if (!row) return null;
  const hit = row.faults.find((f) => fault.includes(f.name) || f.name.includes(fault));
  return hit ? { min: hit.min, max: hit.max } : null;
}
