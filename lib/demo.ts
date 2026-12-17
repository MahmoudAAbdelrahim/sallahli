/**
 * Sample content for the screens that have no real data behind them yet.
 * Everything here is labelled as demo in the UI and is never presented as a
 * real courier, a real payment, a real policy or a real business figure.
 */

export const DEMO_TAG = 'بيانات تجريبية';

export const DEMO_NOTE = 'كل الأرقام والحالات في الشاشة دي عيّنة للعرض، مش عمليات حقيقية.';

/** The four order steps shown on the tracking and order cards. */
export const ORDER_STEPS = ['تم الطلب', 'التحضير', 'في الطريق', 'التسليم'] as const;

/** Synthetic courier card. No phone number, because inventing one would be a fake contact. */
export const COURIER = {
  name: 'مندوب تجريبي',
  rating: '4.9',
  trips: 724,
  note: 'المندوب هنا عيّنة للعرض، ومفيش رقم تواصل حقيقي في النسخة التجريبية.',
};

export const RATE_TAGS = ['محترم', 'جه في الميعاد', 'غلاف سليم', 'بطيء شوية', 'محتاج توضيح أكتر'];

export const RATE_MERCHANT_TAGS = ['الجهاز زي الوصف', 'التغليف محترم', 'التواصل سريع', 'الوصف ناقص'];

export const INSPECTION_CHECKS = [
  { label: 'الشاشة أصلية بدون خدوش', ok: true },
  { label: 'صحة البطارية', ok: true, value: '92%' },
  { label: 'الكاميرا الأمامية والخلفية', ok: true },
  { label: 'السماعات والميكروفون', ok: true },
  { label: 'منفذ الشحن والشاحن', ok: true },
  { label: 'الأزرار واللمس', ok: true },
  { label: 'الشبكة والواي فاي', ok: true },
  { label: 'البصمة أو التعرف على الوجه', ok: true },
  { label: 'حالة الظهر', ok: false, value: 'خدش بسيط' },
  { label: 'الضمان والتاريخ', ok: true },
];

export const WARRANTY_DAYS = 90;
export const RETURN_DAYS = 14;

export const WARRANTY_COVERED = [
  'عيب مصنعي في الشاشة أو البطارية',
  'الجهاز مش زي الوصف',
  'تلف أثناء الشحن',
];

export const WARRANTY_NOT_COVERED = [
  'كسر أو مية بعد الاستلام',
  'فتح الجهاز عند فني تاني',
  'فقدان الملحقات',
];

export const COUPONS = [
  { code: 'TECH15', label: 'خصم 15% على اللابتوبات', note: 'حد أقصى 500 ج.م · كل المتاجر' },
  { code: 'SAVE100', label: 'خصم 100 ج.م', note: 'أول أوردر · حد أدنى 1,500 ج.م' },
  { code: 'TECHZONE', label: 'شحن مجاني', note: 'من متجر تيك زون · كل أوردر' },
];

export const STORE_OFFERS = [
  { store: 'موبايل ماستر', text: 'خصم 8% على السماعات لحد الجمعة', tag: '-8%' },
  { store: 'ليب توب هاوس', text: 'هدية شنطة مع كل لابتوب', tag: 'هدية' },
];

export const POINTS_RULES = [
  { label: 'كل 10 ج.م شراء', value: '+1 نقطة' },
  { label: 'تقييم بعد استلام الأوردر', value: '+20 نقطة' },
  { label: 'دعوة صديق يسجل ويشتري', value: '+100 نقطة' },
];

export const POINTS_TO_EGP = 10; // 10 points = 1 EGP, demo rate only

export const SUPPORT_TOPICS = ['تتبع طلب', 'استرجاع أو ضمان', 'مشكلة في الدفع', 'شكوى على تاجر'];

export const SUPPORT_HOURS = 'الدعم بيجاوب من 9 ص لـ 10 م. الأرقام والردود هنا عيّنة للعرض.';

export const DISPUTE_REASONS = ['الجهاز مش زي الوصف', 'تأخير', 'جهاز تالف'];

export const FAQ = [
  {
    q: 'إزاي بستلم فلوسي لو بعت جهاز؟',
    a: 'في النسخة التجريبية الفلوس بتتحول لمحفظة تجريبية بعد التسليم، ونسبة المنصة 15% بتتخصم منها. مفيش تحويل فلوس حقيقي في النسخة دي.',
  },
  { q: 'الضمان بيغطي إيه؟', a: 'الضمان في النسخة التجريبية 3 شهور على الإصلاح. التفاصيل الكاملة في صفحة «الضمان والاسترجاع».' },
  { q: 'أقدر أرجّع الجهاز لو مش عاجبني؟', a: 'الاسترجاع متاح خلال 14 يوم في النموذج التجريبي، والشروط في صفحة الضمان والاسترجاع.' },
  { q: 'مين المسؤول لو الشحنة اتلفت؟', a: 'المنصة بتتوسط بين التاجر والعميل، ولو فيه خلاف بيتفتح نزاع وبيتراجع خلال 24 ساعة في النموذج التجريبي.' },
  { q: 'إزاي أتابع طلب الصيانة؟', a: 'من تبويب «تتبع» تحت، بكود الطلب أو من صفحة طلباتي.' },
  { q: 'أقدر أفتح متجر؟', a: 'أيوه، من صفحة «سجل متجرك» وتختار نوع الحساب تاجر وقت التسجيل.' },
];

export const TERMS_ROWS = [
  { t: 'العمولة والدفع', b: '15% من كل أوردر · التحصيل تلقائي في النموذج التجريبي' },
  { t: 'الوسيط والمسؤولية', b: 'المنصة وسيط بين التاجر والعميل' },
  { t: 'الخصوصية والبيانات', b: 'إيه اللي بنجمعه وإزاي بنحفظه' },
];

export const POLICY_DRAFT_NOTE =
  'النصوص دي مسودة عرض للنسخة التجريبية، مش سياسة قانونية نهائية ومش وعد تجاري.';
