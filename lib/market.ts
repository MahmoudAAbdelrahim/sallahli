// Marketplace rules that both the UI and the API routes read from one place.

/** Commission the platform keeps from every sale. The merchant gets the rest. */
export const FEE_PCT = 15;

/** Highest cash withdrawal a store can request in one day. Demo-only number, configurable per deployment. */
export const WITHDRAW_DAILY_CAP = Math.max(1, Number(process.env.DEMO_WITHDRAW_DAILY_CAP ?? 5000) || 5000);

export const WITHDRAW_CAP_NOTE =
  'سقف السحب اليومي ده رقم تجريبي للعرض بس، مش قاعدة نهائية، وقابل للتعديل من إعدادات المشروع.';

export const CATEGORIES = [
  { key: 'phones', label: 'موبايلات' },
  { key: 'laptops', label: 'لابتوبات' },
  { key: 'tablets', label: 'تابلت' },
  { key: 'headphones', label: 'سماعات' },
  { key: 'watches', label: 'ساعات' },
  { key: 'screens', label: 'شاشات' },
  { key: 'appliances', label: 'أجهزة منزلية' },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export function categoryLabel(key: string | null | undefined): string {
  return CATEGORIES.find((c) => c.key === key)?.label ?? 'أجهزة';
}

/** The spec rows the comparison table renders, in display order. */
export const SPEC_FIELDS = [
  { key: 'screen', label: 'الشاشة' },
  { key: 'chip', label: 'المعالج' },
  { key: 'ram', label: 'الرام' },
  { key: 'storage', label: 'التخزين' },
  { key: 'battery', label: 'البطارية' },
  { key: 'camera', label: 'الكاميرا' },
  { key: 'os', label: 'النظام' },
  { key: 'weight', label: 'الوزن' },
  { key: 'warranty', label: 'الضمان' },
] as const;

export type Specs = Record<string, string>;

/** Splits a sale into the platform fee and what the merchant receives. */
export function feeSplit(amount: number, feePct = FEE_PCT) {
  const gross = Math.round(amount * 100) / 100;
  const fee = Math.round(gross * feePct) / 100;
  const net = Math.round((gross - fee) * 100) / 100;
  return { gross, fee, net };
}

export function purchaseCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `MALL-${out}`;
}

export function withdrawalCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return base || `store-${Math.random().toString(36).slice(2, 8)}`;
}

/** Read only the spec fields we know, trimmed and capped, from untrusted input. */
export function pickSpecs(input: unknown): Specs {
  const raw = (input ?? {}) as Record<string, unknown>;
  const out: Specs = {};
  for (const f of SPEC_FIELDS) {
    const value = String(raw[f.key] ?? '').trim();
    if (value) out[f.key] = value.slice(0, 80);
  }
  return out;
}

export const MONEY_DEMO_NOTE =
  'دفع تجريبي: الأرقام والحوالات هنا وهمية للعرض بس، ومفيش فلوس حقيقية بتتحرك ولا بتتحول.';

export const VERIFY_DEMO_NOTE =
  'توثيق تجريبي للعرض: مفيش رفع بطاقة ولا سيلفي ولا صور، ومفيش أي بيانات حقيقية بتتخزن أو بتتبعت لأي جهة.';

export const PLATFORM_ROLE =
  'صلّحلي وسيط بين العميل والمتجر: العميل بيدفع للمنصة، والمنصة بتخصم نسبتها وبتسجل الباقي للمتجر في محفظته.';

/** Optional paid ads, monthly only. Prices are sample numbers for the demo. */
export const AD_PLANS = [
  { id: 'boost-month', name: 'إعلان شهري', price: 500, days: 30, blurb: 'ظهور في مقدمة السوق وفي قسم المتاجر لمدة شهر.' },
  { id: 'boost-month-plus', name: 'إعلان شهري مميز', price: 900, days: 30, blurb: 'ظهور في المقدمة وأولوية في نتائج البحث لمدة شهر.' },
] as const;

export const AD_PRICING_NOTE = 'الأسعار دي عيّنة للعرض بس ومش تسعير نهائي، والاشتراك شهري اختياري.';

