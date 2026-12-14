import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';

const scrypt = promisify(scryptCb);
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}
const reset = process.argv.includes('--reset');
const client = new pg.Client({
  connectionString: url,
  ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});
await client.connect();

async function hash(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

const existing = await client.query('select count(*)::int as n from users');
if (existing.rows[0].n > 0 && !reset) {
  console.log(`seed skipped: ${existing.rows[0].n} users already exist (use --reset to wipe)`);
  await client.end();
  process.exit(0);
}

if (reset) {
  await client.query(`truncate table messages, threads, order_photos, order_events, orders, inventory, technicians,
    listings, site_images, sessions, auth_attempts, audit_log, workshops, users restart identity cascade`);
  console.log('existing data wiped');
}

const PASSWORD = 'demo1234';
const pw = await hash(PASSWORD);
const daysAgo = (d, h = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(h, (d * 7) % 60, 0, 0);
  return date;
};

async function user(name, phone, role) {
  const res = await client.query(
    'insert into users (name, phone, password_hash, role) values ($1,$2,$3,$4) returning id',
    [name, phone, pw, role],
  );
  return res.rows[0].id;
}

const ownerId = await user('حسن النور', '01000000002', 'workshop');
const mahmoud = await user('محمود عبد الرحيم', '01000000001', 'customer');
const sara = await user('سارة إبراهيم', '01000000003', 'customer');
const mostafa = await user('مصطفى عبد الله', '01000000004', 'customer');

const ws = await client.query(
  `insert into workshops (owner_id, name, area, phone, about)
   values ($1,'صلّحلي','الحي الأول','01000000002','محل صلّحلي لصيانة الموبايلات واللابتوبات في أسيوط، شغل بضمان مكتوب 3 شهور.')
   returning id`,
  [ownerId],
);
const workshopId = ws.rows[0].id;

async function tech(name, specialty, rating, jobs) {
  const res = await client.query(
    'insert into technicians (workshop_id, name, specialty, rating, jobs_done) values ($1,$2,$3,$4,$5) returning id',
    [workshopId, name, specialty, rating, jobs],
  );
  return res.rows[0].id;
}
const tMohamed = await tech('محمد عبد الله', 'موبايلات', 4.9, 62);
const tAhmed = await tech('أحمد سيد', 'بوردات', 4.7, 41);
const tKareem = await tech('كريم فتحي', 'لابتوب', 4.8, 37);

const inventory = [
  ['شاشة آيفون 13 أصلية', 'قطع غيار', 'SCR-IP13', 4, 2100, 3400],
  ['شاشة آيفون 12 خدمة', 'قطع غيار', 'SCR-IP12', 6, 1200, 1900],
  ['بطارية آيفون 12 أصلية', 'قطع غيار', 'BAT-IP12', 9, 520, 950],
  ['بطارية سامسونج A54', 'قطع غيار', 'BAT-A54', 7, 380, 700],
  ['شاشة لابتوب Dell 15.6', 'قطع غيار', 'SCR-DL156', 2, 1200, 1850],
  ['هارد SSD 480 جيجا', 'قطع غيار', 'SSD-480', 5, 780, 1150],
  ['شاحن Anker 20 وات', 'إكسسوار', 'CHG-ANK20', 14, 260, 450],
  ['كيبورد لابتوب HP', 'قطع غيار', 'KBD-HP', 1, 480, 700],
  ['مفك حراري ومسدس هوت اير', 'أدوات', 'TLS-HOT', 2, 1800, 0],
  ['كابل شحن Type-C', 'إكسسوار', 'CBL-TC', 22, 60, 150],
];
for (const [name, category, sku, qty, cost, price] of inventory) {
  await client.query(
    'insert into inventory (workshop_id, name, category, sku, qty, cost, price) values ($1,$2,$3,$4,$5,$6,$7)',
    [workshopId, name, category, sku, qty, cost, price],
  );
}

const listings = [
  ['آيفون 12 · 128 جيجا', 'device', 'phones', 'مستعمل كالجديد', 18500, 'الحي الأول', 'صلّحلي', true, true, '/img/listing-phone.jpg'],
  ['سامسونج A54 · 256 جيجا', 'device', 'phones', 'مستعمل بحالة جيدة', 9800, 'الأربعين', 'أحمد سيد', false, false, '/img/listing-samsung.jpg'],
  ['شاشة آيفون 13 أصلية', 'part', 'parts', 'جديدة', 3400, 'الحي الأول', 'صلّحلي', true, true, '/img/listing-screen.jpg'],
  ['لابتوب Lenovo ThinkPad T480', 'device', 'laptops', 'مستعمل', 11200, 'الزهراء', 'عمرو حسن', true, false, '/img/listing-laptop.jpg'],
  ['بطارية آيفون 12 أصلية', 'part', 'parts', 'جديدة', 950, 'الحي الثاني', 'محمود فتحي', false, false, '/img/listing-battery.jpg'],
  ['شاحن Anker 20 وات', 'accessory', 'accessories', 'جديد', 450, 'الأربعين', 'موبايل زون', true, false, '/img/listing-charger.jpg'],
  ['شاومي Redmi Note 12', 'device', 'phones', 'مستعمل', 5600, 'الوليدية', 'مصطفى عبد الله', false, false, '/img/listing-phone-2.jpg'],
  ['شاشة لابتوب Dell 15.6', 'part', 'parts', 'جديدة', 1850, 'الزهراء', 'عمرو حسن', true, false, '/img/listing-laptop-screen.jpg'],
  ['آيباد 9 · 64 جيجا', 'device', 'tablets', 'مستعمل بحالة جيدة', 8900, 'المعلمين', 'سارة إبراهيم', false, false, '/img/listing-tablet.jpg'],
  ['بطارية لابتوب Lenovo', 'part', 'parts', 'جديدة', 1300, 'الحي الأول', 'صلّحلي', true, false, '/img/listing-laptop-battery.jpg'],
  ['هارد SSD 480 جيجا', 'part', 'parts', 'جديد', 1150, 'الحي الثاني', 'عمرو حسن', true, false, '/img/listing-ssd.jpg'],
  ['كيبورد لابتوب HP', 'part', 'parts', 'جديد', 700, 'الأربعين', 'محمود فتحي', false, false, '/img/listing-keyboard.jpg'],
];
for (const row of listings) {
  const [title, kind, group, condition, price, area, seller, verified, featured, image] = row;
  await client.query(
    `insert into listings (title, kind, "group", condition, price, area, seller, verified, featured, image_url)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [title, kind, group, condition, price, area, seller, verified, featured, image],
  );
}

const siteImages = [
  ['hero_main', '/img/hero-tech.jpg', 'فني بيفحص موبايل في الورشة', 'الرئيسية'],
  ['about_workshop', '/img/shop-interior.jpg', 'محل صيانة أجهزة من الداخل', 'الرئيسية'],
  ['cta_banner', '/img/workbench-tools.jpg', 'أدوات صيانة على طاولة العمل', 'الرئيسية'],
  ['service_screen', '/img/bench-repair.jpg', 'تغيير شاشة موبايل على طاولة الفحص', 'الخدمات'],
  ['service_battery', '/img/listing-battery.jpg', 'بطارية موبايل أصلية', 'الخدمات'],
  ['service_water', '/img/soldering.jpg', 'تنظيف بوردة بعد دخول مية', 'الخدمات'],
  ['service_laptop', '/img/laptop-repair.jpg', 'صيانة لابتوب من الداخل', 'الخدمات'],
  ['team_1', '/img/tech-1.jpg', 'فني صيانة', 'الفريق'],
  ['team_2', '/img/tech-2.jpg', 'فني صيانة', 'الفريق'],
  ['team_3', '/img/tech-laptop.jpg', 'فني صيانة لابتوب', 'الفريق'],
];
for (const [slot, imgUrl, alt, group] of siteImages) {
  await client.query(
    'insert into site_images (slot, url, alt, group_name) values ($1,$2,$3,$4) on conflict (slot) do nothing',
    [slot, imgUrl, alt, group],
  );
}

async function order(o) {
  const res = await client.query(
    `insert into orders (code, customer_id, workshop_id, technician_id, device_type, brand, model, fault, notes,
        pickup, area, address, status, quote, final_total, created_at, updated_at, delivered_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) returning id`,
    [
      o.code, o.customer, workshopId, o.tech ?? null, o.device, o.brand ?? null, o.model ?? null, o.fault,
      o.notes ?? null, o.pickup ?? 'home', o.area ?? 'الحي الأول', o.address ?? null, o.status,
      o.quote ?? null, o.final ?? null, o.created, o.created, o.delivered ?? null,
    ],
  );
  const orderId = res.rows[0].id;
  for (const [status, note, at] of o.events) {
    await client.query(
      'insert into order_events (order_id, status, note, actor_id, created_at) values ($1,$2,$3,$4,$5)',
      [orderId, status, note, ownerId, at],
    );
  }
  const th = await client.query(
    'insert into threads (order_id, customer_id, workshop_id, created_at) values ($1,$2,$3,$4) returning id',
    [orderId, o.customer, workshopId, o.created],
  );
  const threadId = th.rows[0].id;
  for (const [who, body, at] of o.messages ?? []) {
    await client.query(
      'insert into messages (thread_id, sender_id, body, created_at) values ($1,$2,$3,$4)',
      [threadId, who === 'owner' ? ownerId : o.customer, body, at],
    );
  }
  if ((o.messages ?? []).length) {
    await client.query('update threads set last_message_at = $2 where id = $1', [
      threadId,
      o.messages[o.messages.length - 1][2],
    ]);
  }
  for (const [kind, photo] of o.photos ?? []) {
    await client.query('insert into order_photos (order_id, kind, url) values ($1,$2,$3)', [orderId, kind, photo]);
  }
  return orderId;
}

// 1) quoted, waiting on the customer
await order({
  code: 'SLH-4K2M9Q',
  customer: mahmoud,
  tech: tMohamed,
  device: 'موبايل',
  brand: 'Apple',
  model: 'iPhone 13',
  fault: 'شاشة مكسورة',
  notes: 'الشاشة اتكسرت من الجنب واللمس شغال',
  address: 'شارع الجمهورية، عمارة 12، الدور 3',
  status: 'quoted',
  quote: 1450,
  created: daysAgo(2, 11),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(2, 11)],
    ['assigned', 'تم تعيين محمد عبد الله', daysAgo(2, 12)],
    ['inspecting', 'الفني بيفحص الجهاز', daysAgo(1, 10)],
    ['quoted', 'عرض سعر: 1450', daysAgo(1, 12)],
  ],
  messages: [
    ['owner', 'أهلًا محمود، استلمنا الجهاز. الشاشة محتاجة تغيير، بنفحص الأول وبنبعتلك السعر.', daysAgo(2, 13)],
    ['customer', 'تمام، بس ياريت أصلية.', daysAgo(2, 13)],
    ['owner', 'الشاشة الأصلية بـ 1450 جنيه وشاملة التركيب والضمان 3 شهور.', daysAgo(1, 12)],
    ['owner', 'لو موافق اضغط «موافق» في الطلب ونبدأ على طول.', daysAgo(1, 12)],
  ],
  photos: [['before', '/img/broken-phone.jpg']],
});

// 2) repairing
await order({
  code: 'SLH-7QW3ZX',
  customer: mahmoud,
  tech: tKareem,
  device: 'لابتوب',
  brand: 'Lenovo',
  model: 'ThinkPad T480',
  fault: 'بطارية ضعيفة',
  notes: 'البطارية بتخلص في نص ساعة',
  status: 'repairing',
  quote: 1200,
  created: daysAgo(4, 9),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(4, 9)],
    ['assigned', 'تم تعيين كريم فتحي', daysAgo(4, 11)],
    ['inspecting', 'قيد الفحص', daysAgo(3, 10)],
    ['quoted', 'عرض سعر: 1200', daysAgo(3, 12)],
    ['approved', 'وافق العميل على السعر', daysAgo(3, 13)],
    ['repairing', 'جاري تركيب البطارية', daysAgo(2, 10)],
  ],
  messages: [
    ['owner', 'البطارية الأصلية متوفرة، السعر 1200 جنيه بالتركيب.', daysAgo(3, 12)],
    ['customer', 'موافق، كمّلوا.', daysAgo(3, 13)],
    ['owner', 'تمام، بنشتغل عليها وهتكون جاهزة بكرة.', daysAgo(2, 10)],
  ],
  photos: [['before', '/img/laptop-repair.jpg']],
});

// 3) delivered (revenue)
await order({
  code: 'SLH-9PL2MN',
  customer: sara,
  tech: tMohamed,
  device: 'تابلت',
  brand: 'Apple',
  model: 'iPad 9',
  fault: 'شاشة مكسورة',
  status: 'delivered',
  quote: 1650,
  final: 1650,
  created: daysAgo(9, 10),
  delivered: daysAgo(7, 16),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(9, 10)],
    ['assigned', 'تم تعيين محمد عبد الله', daysAgo(9, 11)],
    ['inspecting', 'قيد الفحص', daysAgo(8, 10)],
    ['quoted', 'عرض سعر: 1650', daysAgo(8, 11)],
    ['approved', 'وافق العميل', daysAgo(8, 12)],
    ['repairing', 'جاري الإصلاح', daysAgo(8, 13)],
    ['ready', 'جاهز للتسليم', daysAgo(7, 12)],
    ['delivered', 'تم التسليم', daysAgo(7, 16)],
  ],
  messages: [
    ['owner', 'الشاشة اتغيرت والجهاز جاهز، تقدر تستلمه النهاردة.', daysAgo(7, 12)],
    ['customer', 'شكرًا، هبعت حد يستلم.', daysAgo(7, 14)],
  ],
  photos: [['before', '/img/listing-tablet.jpg'], ['after', '/img/bench-repair.jpg']],
});

// 4) delivered older
await order({
  code: 'SLH-2RT8KL',
  customer: mostafa,
  tech: tAhmed,
  device: 'موبايل',
  brand: 'Samsung',
  model: 'A54',
  fault: 'مش بيشحن',
  status: 'delivered',
  quote: 480,
  final: 480,
  created: daysAgo(16, 9),
  delivered: daysAgo(14, 15),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(16, 9)],
    ['assigned', 'تم تعيين أحمد سيد', daysAgo(16, 10)],
    ['inspecting', 'قيد الفحص', daysAgo(15, 11)],
    ['quoted', 'عرض سعر: 480', daysAgo(15, 12)],
    ['approved', 'وافق العميل', daysAgo(15, 12)],
    ['repairing', 'تغيير سوكت الشحن', daysAgo(15, 14)],
    ['ready', 'جاهز للتسليم', daysAgo(14, 11)],
    ['delivered', 'تم التسليم', daysAgo(14, 15)],
  ],
  messages: [['owner', 'السوكت اتغير والجهاز بيشحن تمام.', daysAgo(14, 11)]],
  photos: [['after', '/img/soldering.jpg']],
});

// 5) ready
await order({
  code: 'SLH-6BV4YU',
  customer: sara,
  tech: tKareem,
  device: 'لابتوب',
  brand: 'HP',
  model: 'ProBook 450',
  fault: 'هارد أو SSD',
  status: 'ready',
  quote: 1400,
  created: daysAgo(3, 15),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(3, 15)],
    ['assigned', 'تم تعيين كريم فتحي', daysAgo(3, 16)],
    ['inspecting', 'قيد الفحص', daysAgo(2, 10)],
    ['quoted', 'عرض سعر: 1400', daysAgo(2, 11)],
    ['approved', 'وافق العميل', daysAgo(2, 12)],
    ['repairing', 'تركيب SSD جديد', daysAgo(1, 10)],
    ['ready', 'جاهز للتسليم', daysAgo(1, 14)],
  ],
  messages: [
    ['owner', 'اللابتوب بقى سريع جدًا بعد الـ SSD. جاهز تستلمي.', daysAgo(1, 14)],
    ['customer', 'هستلمه بكرة الصبح.', daysAgo(1, 15)],
  ],
  photos: [['before', '/img/laptop-repair.jpg'], ['after', '/img/workbench-tools.jpg']],
});

// 6) inspecting, no quote yet
await order({
  code: 'SLH-8NC5WD',
  customer: mostafa,
  tech: tAhmed,
  device: 'موبايل',
  brand: 'Xiaomi',
  model: 'Redmi Note 12',
  fault: 'دخل ماية',
  notes: 'الجهاز وقع في الماية امبارح',
  status: 'inspecting',
  created: daysAgo(1, 18),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(1, 18)],
    ['assigned', 'تم تعيين أحمد سيد', daysAgo(1, 19)],
    ['inspecting', 'بنظف البوردة ونفحص', daysAgo(0, 10)],
  ],
  messages: [['owner', 'استلمنا الجهاز، بنفك وننشف البوردة الأول وقبل أي شغل هنجيبلك السعر.', daysAgo(0, 10)]],
});

// 7) delivered oldest, for the monthly chart
await order({
  code: 'SLH-3JX7PL',
  customer: mahmoud,
  tech: tMohamed,
  device: 'موبايل',
  brand: 'Apple',
  model: 'iPhone 12',
  fault: 'بطارية ضعيفة',
  status: 'delivered',
  quote: 620,
  final: 620,
  created: daysAgo(26, 10),
  delivered: daysAgo(24, 13),
  events: [
    ['new', 'تم استلام الطلب', daysAgo(26, 10)],
    ['assigned', 'تم تعيين محمد عبد الله', daysAgo(26, 11)],
    ['inspecting', 'قيد الفحص', daysAgo(25, 10)],
    ['quoted', 'عرض سعر: 620', daysAgo(25, 11)],
    ['approved', 'وافق العميل', daysAgo(25, 12)],
    ['repairing', 'تغيير البطارية', daysAgo(25, 13)],
    ['ready', 'جاهز للتسليم', daysAgo(24, 11)],
    ['delivered', 'تم التسليم', daysAgo(24, 13)],
  ],
  messages: [['owner', 'البطارية اتغيرت، صحة البطارية 100%.', daysAgo(24, 11)]],
});

// 8) brand new, unassigned
await order({
  code: 'SLH-5DK9QS',
  customer: sara,
  device: 'شاشة كمبيوتر',
  brand: 'Dell',
  model: 'P2419H',
  fault: 'مش بيفتح',
  status: 'new',
  created: daysAgo(0, 9),
  events: [['new', 'تم استلام الطلب', daysAgo(0, 9)]],
});

console.log('seeded');
console.log('customer login: 01000000001 / ' + PASSWORD);
console.log('workshop login: 01000000002 / ' + PASSWORD);
await client.end();
