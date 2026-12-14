import { l, type L } from './site';

export const DEVICE_NAMES: Record<string, L> = {
    phone: l('موبايل', 'Phone'),
    laptop: l('لابتوب', 'Laptop'),
    tablet: l('تابلت', 'Tablet'),
    monitor: l('شاشة كمبيوتر', 'Desktop monitor'),
    appliance: l('جهاز منزلي', 'Home appliance'),
};

export const FAULT_NAMES: Record<string, L> = {
    screen: l('شاشة مكسورة', 'Broken screen'),
    battery: l('بطارية ضعيفة', 'Weak battery'),
    charging: l('مش بيشحن', 'Not charging'),
    board: l('لوحة أو بوردة', 'Board fault'),
    software: l('سوفت وير', 'Software'),
    water: l('دخل ماية', 'Water damage'),
    keyboard: l('كيبورد', 'Keyboard'),
    hdd: l('هارد أو SSD', 'Drive'),
    cooling: l('سخونة وتبريد', 'Overheating'),
    power: l('مش بيفتح', 'Will not power on'),
    cable: l('كابل أو كونفرتر', 'Cable or converter'),
    motor: l('موتور', 'Motor'),
    leak: l('تسريب', 'Leak'),
    general: l('صيانة عامة', 'General service'),
};

export type Device = {
    key: string;
    glyph: 'phone' | 'laptop' | 'tablet' | 'monitor' | 'appliance';
    faults: { key: string; min: number; max: number }[];
};

export const DEVICES: Device[] = [
    {
        key: 'phone',
        glyph: 'phone',
        faults: [
            { key: 'screen', min: 900, max: 1400 },
            { key: 'battery', min: 450, max: 700 },
            { key: 'charging', min: 300, max: 600 },
            { key: 'board', min: 600, max: 1200 },
            { key: 'software', min: 200, max: 350 },
            { key: 'water', min: 400, max: 900 },
        ],
    },
    {
        key: 'laptop',
        glyph: 'laptop',
        faults: [
            { key: 'screen', min: 1500, max: 2600 },
            { key: 'battery', min: 900, max: 1500 },
            { key: 'keyboard', min: 700, max: 1200 },
            { key: 'hdd', min: 800, max: 1600 },
            { key: 'cooling', min: 400, max: 800 },
            { key: 'power', min: 350, max: 700 },
        ],
    },
    {
        key: 'tablet',
        glyph: 'tablet',
        faults: [
            { key: 'screen', min: 1100, max: 1900 },
            { key: 'battery', min: 600, max: 950 },
            { key: 'charging', min: 350, max: 650 },
            { key: 'software', min: 200, max: 350 },
        ],
    },
    {
        key: 'monitor',
        glyph: 'monitor',
        faults: [
            { key: 'power', min: 500, max: 900 },
            { key: 'board', min: 900, max: 1800 },
            { key: 'cable', min: 200, max: 400 },
        ],
    },
    {
        key: 'appliance',
        glyph: 'appliance',
        faults: [
            { key: 'board', min: 700, max: 1500 },
            { key: 'leak', min: 400, max: 900 },
            { key: 'motor', min: 900, max: 1800 },
            { key: 'general', min: 300, max: 600 },
        ],
    },
];

export const AREAS: L[] = [
    l('الحي الأول', 'First district'),
    l('الحي الثاني', 'Second district'),
    l('الوليدية', 'Walidiya'),
    l('الأربعين', 'Al Arbaaeen'),
    l('الزهراء', 'Zahraa'),
    l('المعلمين', 'Moallemeen'),
];

export const PICKUP: { key: 'home' | 'center' | 'office'; name: L; detail: L; fee: number }[] = [
    { key: 'home', name: l('استلام من البيت', 'Pickup from home'), detail: l('مندوب يمر عليك في نفس اليوم', 'A courier comes the same day'), fee: 25 },
    { key: 'center', name: l('تسليم في المركز', 'Drop off at the centre'), detail: l('أقرب مركز صيانة على الخريطة', 'The nearest centre on the map'), fee: 0 },
    { key: 'office', name: l('استلام من المكتب', 'Collect from our office'), detail: l('شارع الجمهورية، أسيوط', 'Gomhouriya Street, Assiut'), fee: 0 },
];

/* ---------------- marketplace ---------------- */

export type Listing = {
    id: string;
    title: L;
    kind: 'device' | 'part' | 'accessory';
    group: 'phones' | 'laptops' | 'tablets' | 'parts' | 'accessories';
    glyph: 'phone' | 'laptop' | 'tablet' | 'battery' | 'screen' | 'chip' | 'charger';
    condition: L;
    price: number;
    area: L;
    seller: L;
    verified: boolean;
};

export const LISTINGS: Listing[] = [
    { id: 'L1', title: l('آيفون 12 · 128 جيجا', 'iPhone 12 · 128 GB'), kind: 'device', group: 'phones', glyph: 'phone', condition: l('مستعمل كالجديد', 'Used, like new'), price: 18500, area: l('الحي الأول', 'First district'), seller: l('ورشة النور', 'Al Nour workshop'), verified: true },
    { id: 'L2', title: l('سامسونج A54 · 256 جيجا', 'Samsung A54 · 256 GB'), kind: 'device', group: 'phones', glyph: 'phone', condition: l('مستعمل بحالة جيدة', 'Used, good'), price: 9800, area: l('الأربعين', 'Al Arbaaeen'), seller: l('أحمد سيد', 'Ahmed Sayed'), verified: false },
    { id: 'L3', title: l('شاشة آيفون 13 أصلية', 'iPhone 13 original screen'), kind: 'part', group: 'parts', glyph: 'screen', condition: l('جديدة', 'New'), price: 3400, area: l('الحي الأول', 'First district'), seller: l('ورشة النور', 'Al Nour workshop'), verified: true },
    { id: 'L4', title: l('لابتوب Lenovo ThinkPad T480', 'Lenovo ThinkPad T480'), kind: 'device', group: 'laptops', glyph: 'laptop', condition: l('مستعمل', 'Used'), price: 11200, area: l('الزهراء', 'Zahraa'), seller: l('مركز الصفوة', 'Al Safwa centre'), verified: true },
    { id: 'L5', title: l('بطارية آيفون 12 أصلية', 'iPhone 12 original battery'), kind: 'part', group: 'parts', glyph: 'battery', condition: l('جديدة', 'New'), price: 950, area: l('الحي الثاني', 'Second district'), seller: l('محمود فتحي', 'Mahmoud Fathy'), verified: false },
    { id: 'L6', title: l('شاحن Anker 20 وات', 'Anker 20W charger'), kind: 'accessory', group: 'accessories', glyph: 'charger', condition: l('جديد', 'New'), price: 450, area: l('الأربعين', 'Al Arbaaeen'), seller: l('موبايل زون', 'Mobile Zone'), verified: true },
    { id: 'L7', title: l('شاومي Redmi Note 12', 'Xiaomi Redmi Note 12'), kind: 'device', group: 'phones', glyph: 'phone', condition: l('مستعمل', 'Used'), price: 5600, area: l('الوليدية', 'Walidiya'), seller: l('مصطفى عبد الله', 'Mostafa Abdallah'), verified: false },
    { id: 'L8', title: l('شاشة لابتوب Dell 15.6', 'Dell 15.6 laptop screen'), kind: 'part', group: 'parts', glyph: 'screen', condition: l('جديدة', 'New'), price: 1850, area: l('الزهراء', 'Zahraa'), seller: l('مركز الصفوة', 'Al Safwa centre'), verified: true },
    { id: 'L9', title: l('آيباد 9 · 64 جيجا', 'iPad 9 · 64 GB'), kind: 'device', group: 'tablets', glyph: 'tablet', condition: l('مستعمل بحالة جيدة', 'Used, good'), price: 8900, area: l('المعلمين', 'Moallemeen'), seller: l('سارة إبراهيم', 'Sara Ibrahim'), verified: false },
    { id: 'L10', title: l('بطارية لابتوب Lenovo', 'Lenovo laptop battery'), kind: 'part', group: 'parts', glyph: 'battery', condition: l('جديدة', 'New'), price: 1300, area: l('الحي الأول', 'First district'), seller: l('ورشة النور', 'Al Nour workshop'), verified: true },
    { id: 'L11', title: l('هارد SSD 480 جيجا', '480 GB SSD'), kind: 'part', group: 'parts', glyph: 'chip', condition: l('جديد', 'New'), price: 1150, area: l('الحي الثاني', 'Second district'), seller: l('مركز الصفوة', 'Al Safwa centre'), verified: true },
    { id: 'L12', title: l('كيبورد لابتوب HP', 'HP laptop keyboard'), kind: 'part', group: 'parts', glyph: 'chip', condition: l('جديد', 'New'), price: 700, area: l('الأربعين', 'Al Arbaaeen'), seller: l('محمود فتحي', 'Mahmoud Fathy'), verified: false },
];

export const LISTING_PHOTOS: Record<string, string> = {
    L1: '/img/listing-phone.jpg',
    L2: '/img/listing-samsung.jpg',
    L3: '/img/listing-screen.jpg',
    L4: '/img/listing-laptop.jpg',
    L5: '/img/listing-battery.jpg',
    L6: '/img/listing-charger.jpg',
    L7: '/img/listing-phone-2.jpg',
    L8: '/img/listing-laptop-screen.jpg',
    L9: '/img/listing-tablet.jpg',
    L10: '/img/listing-laptop-battery.jpg',
    L11: '/img/listing-ssd.jpg',
    L12: '/img/listing-keyboard.jpg',
};

export const MARKET_FILTERS: { key: string; name: L }[] = [
    { key: 'all', name: l('الكل', 'All') },
    { key: 'phones', name: l('موبايلات', 'Phones') },
    { key: 'laptops', name: l('لابتوبات', 'Laptops') },
    { key: 'tablets', name: l('تابلت', 'Tablets') },
    { key: 'parts', name: l('قطع غيار', 'Parts') },
    { key: 'accessories', name: l('إكسسوارات', 'Accessories') },
];

/* ---------------- money ---------------- */

export const PLANS: { key: string; name: L; price: string; unit: L; lead?: boolean; items: L[] }[] = [
    {
        key: 'customer',
        name: l('للعميل', 'For the customer'),
        price: '0',
        unit: l('الطلب والتتبع مجاني', 'requests and tracking are free'),
        items: [
            l('فحص مكتوب وسعر قبل الإصلاح', 'Written inspection and a price before the repair'),
            l('ضمان 3 شهور على كل إصلاح', '3-month warranty on every repair'),
            l('تتبع الحالة وصور قبل وبعد', 'Status tracking with before-and-after photos'),
        ],
    },
    {
        key: 'technician',
        name: l('للفني أو الورشة', 'For the technician or workshop'),
        price: '350',
        unit: l('في الشهر', 'a month'),
        lead: true,
        items: [
            l('نظام إدارة الطلبات والمخزون والفواتير', 'Requests, stock and invoices in one system'),
            l('ظهور في نتائج الصيانة داخل أسيوط', 'Listed in repair results across Assiut'),
            l('شارة الفني الموثّق بعد اختبار مختصر', 'Verified badge after a short test'),
        ],
    },
    {
        key: 'shop',
        name: l('للمحل اللي بيبيع', 'For a shop that sells'),
        price: '600',
        unit: l('في الشهر', 'a month'),
        items: [
            l('إعلانات في السوق مع علامة موثّق', 'Marketplace listings with a verified mark'),
            l('ترتيب ممول في نتائج البحث', 'Paid placement in search results'),
            l('تقارير مبيعات شهرية', 'Monthly sales reports'),
        ],
    },
];
