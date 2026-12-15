// Shop identity used by the footer and any page that needs the shop's own details.
// Every value here is safe to edit without touching layout or styles.
export const SHOP = {
  name: 'صلّحلي',
  city: 'أسيوط',
  tagline: 'صيانة موبايلات ولابتوبات بضمان مكتوب، واستلام الجهاز من البيت داخل أسيوط.',
  phone: '0100 000 0002',
  phoneHref: 'tel:+201000000002',
  whatsapp: '+201000000002',
  whatsappHref: 'https://wa.me/201000000002',
  address: 'أسيوط — الحي الأول',
  areas: 'بنستلم من الحي الأول، الأربعين، الوليدية، الزهراء، والمعلمين.',
  hours: [
    { days: 'السبت – الخميس', time: '10 ص – 9 م' },
    { days: 'الجمعة', time: 'مقفول' },
  ],
  legal: 'الأسعار بالجنيه المصري. الضمان 3 شهور على الإصلاح وقطع الغيار.',
  platform:
    'صلّحلي وسيط بين العميل والمتجر: الدفع بيتم للمنصة، والمنصة بتخصم نسبتها وبتسجل الباقي للمتجر في محفظته.',
} as const;

export const FOOTER_LINKS = [
  { href: '/market', label: 'السوق' },
  { href: '/stores', label: 'المتاجر' },
  { href: '/compare', label: 'قارن جهازين' },
  { href: '/sell', label: 'بيع جهازك' },
  { href: '/repair', label: 'الخدمات' },
  { href: '/pricing', label: 'الأسعار' },
  { href: '/track', label: 'تتبع الطلب' },
  { href: '/technicians', label: 'الفنيين' },
  { href: '/how-it-works', label: 'إزاي تستخدم الموقع' },
] as const;
