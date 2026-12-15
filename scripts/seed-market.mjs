// Adds the marketplace demo content: stores, categories, specs, a demo device
// catalog for comparison, ad plans, one demo sale with wallet entries and a
// review. Safe to run more than once: everything checks before it inserts.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}
const client = new pg.Client({
  connectionString: url,
  ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined,
});
await client.connect();

const FEE_PCT = 15;

const plans = [
  ['boost-month', 'إعلان شهري', 500, 30, 'ظهور في مقدمة السوق وفي قسم المتاجر لمدة شهر.'],
  ['boost-month-plus', 'إعلان شهري مميز', 900, 30, 'ظهور في المقدمة وأولوية في نتائج البحث لمدة شهر.'],
];
await client.query(
  "delete from ad_plans where id not in ('boost-month','boost-month-plus') and id not in (select plan_id from ad_subscriptions)",
);
for (const [id, name, price, days, blurb] of plans) {
  await client.query(
    `insert into ad_plans (id, name, price, days, blurb) values ($1,$2,$3,$4,$5)
     on conflict (id) do update set name = excluded.name, price = excluded.price, days = excluded.days, blurb = excluded.blurb`,
    [id, name, price, days, blurb],
  );
}

const owner = await client.query("select id from users where role = 'workshop' order by created_at limit 1");
const ownerId = owner.rows[0]?.id ?? null;

const stores = [
  {
    slug: 'sallahli-store',
    name: 'صلّحلي ستور',
    about: 'واجهة محل صلّحلي لبيع الأجهزة المستعملة المتفحصة وقطع الغيار الأصلية.',
    area: 'الحي الأول',
    phone: '01000000002',
    verified: true,
    owner: ownerId,
    logo: '/img/store-sallahli.svg',
  },
  {
    slug: 'mobile-zone',
    name: 'موبايل زون',
    about: 'بيانات تجريبية للعرض: متجر موبايلات وإكسسوارات في الأربعين.',
    area: 'الأربعين',
    phone: null,
    verified: false,
    owner: null,
    logo: '/img/store-mobilezone.svg',
    hours: 'السبت – الخميس: 10 ص – 9 م\nالجمعة: مقفول',
  },
  {
    slug: 'tech-point',
    name: 'تك بوينت',
    about: 'بيانات تجريبية للعرض: متجر لابتوبات وشاشات في الزهراء.',
    area: 'الزهراء',
    phone: null,
    verified: false,
    owner: null,
    logo: '/img/store-techpoint.svg',
    hours: 'كل يوم من 11 ص – 10 م ما عدا الجمعة',
  },
];

const storeIds = {};
for (const s of stores) {
  const existing = await client.query('select id from stores where slug = $1', [s.slug]);
  if (existing.rows[0]) {
    storeIds[s.slug] = existing.rows[0].id;
    continue;
  }
  const res = await client.query(
    `insert into stores (owner_id, name, slug, about, area, phone, logo_url, verified, demo, hours)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
    [s.owner, s.name, s.slug, s.about, s.area, s.phone, s.logo, s.verified, s.slug !== 'sallahli-store', s.hours ?? null],
  );
  storeIds[s.slug] = res.rows[0].id;
  await client.query('insert into wallets (store_id, balance) values ($1, 0) on conflict (store_id) do nothing', [
    res.rows[0].id,
  ]);
}

const categoryByGroup = { phones: 'phones', laptops: 'laptops', tablets: 'tablets' };
const rows = await client.query('select id, title, "group", seller, store_id, category from listings');
for (const row of rows.rows) {
  const seller = (row.seller ?? '').trim();
  let storeId = row.store_id;
  if (!storeId) {
    if (seller === 'صلّحلي') storeId = storeIds['sallahli-store'];
    else if (seller === 'موبايل زون') storeId = storeIds['mobile-zone'];
    else if (seller === 'عمرو حسن') storeId = storeIds['tech-point'];
  }
  const category = row.category ?? categoryByGroup[row.group] ?? 'parts';
  await client.query('update listings set store_id = $2, category = $3 where id = $1', [row.id, storeId, category]);
}

const demoListings = [
  {
    title: 'ساعة ذكية (بيانات تجريبية)',
    category: 'watches',
    group: 'watches',
    price: 2200,
    condition: 'جديد',
    store: 'mobile-zone',
    image: '/img/listing-watch.jpg',
    specs: { screen: '1.4 بوصة', battery: '7 أيام', os: 'نظام تجريبي', weight: '38 جرام', warranty: 'سنة' },
  },
  {
    title: 'سماعة أذن (بيانات تجريبية)',
    category: 'headphones',
    group: 'accessories',
    price: 850,
    condition: 'جديد',
    store: 'mobile-zone',
    image: '/img/listing-audio.jpg',
    specs: { battery: '30 ساعة', weight: '45 جرام', warranty: '6 شهور' },
  },
  {
    title: 'شاشة 24 بوصة (بيانات تجريبية)',
    category: 'screens',
    group: 'accessories',
    price: 4300,
    condition: 'جديد',
    store: 'tech-point',
    image: '/img/cat-screens.svg',
    specs: { screen: '24 بوصة', warranty: 'سنة' },
  },
  {
    title: 'موبايل 5G (بيانات تجريبية)',
    category: 'phones',
    group: 'phones',
    price: 7400,
    condition: 'جديد',
    store: 'mobile-zone',
    image: '/img/listing-phone-2.jpg',
    specs: {
      screen: '6.5 بوصة OLED',
      chip: 'ثماني الأنوية',
      ram: '8 جيجا',
      storage: '256 جيجا',
      battery: '5000 مللي أمبير',
      camera: '50 ميجابكسل',
      os: 'أندرويد',
      weight: '190 جرام',
      warranty: 'سنة',
    },
  },
  {
    title: 'تابلت للأطفال (بيانات تجريبية)',
    category: 'tablets',
    group: 'tablets',
    price: 3900,
    condition: 'مستعمل بحالة جيدة',
    store: 'tech-point',
    image: '/img/listing-tablet.jpg',
    specs: { screen: '10 بوصة', ram: '4 جيجا', storage: '64 جيجا', battery: '5000 مللي أمبير' },
  },
  {
    title: 'غسالة أطباق صغيرة (بيانات تجريبية)',
    category: 'appliances',
    group: 'appliances',
    price: 9500,
    condition: 'جديد',
    store: 'tech-point',
    image: '/img/cat-appliances.svg',
    specs: { weight: '25 كجم', warranty: 'سنتين' },
  },
];
for (const l of demoListings) {
  const exists = await client.query('select id from listings where title = $1', [l.title]);
  if (exists.rows[0]) continue;
  await client.query(
    `insert into listings (title, kind, "group", category, condition, price, area, seller, verified, featured, image_url, store_id, specs, description, for_sale)
     values ($1,'device',$2,$3,$4,$5,$6,$7,false,false,$8,$9,$10,$11,true)`,
    [
      l.title,
      l.group,
      l.category,
      l.condition,
      l.price,
      null,
      stores.find((s) => s.slug === l.store)?.name ?? null,
      l.image,
      storeIds[l.store],
      JSON.stringify(l.specs),
      'بيانات تجريبية للعرض فقط، ملهاش علاقة بمنتج حقيقي.',
    ],
  );
}

const catalog = [
  {
    label: 'عيّنة موبايل أ (بيانات تجريبية)',
    category: 'phones',
    specs: { screen: '6.1 بوصة', chip: 'ثماني الأنوية', ram: '8 جيجا', storage: '128 جيجا', battery: '4000 مللي أمبير', camera: '48 ميجابكسل', weight: '172 جرام' },
  },
  {
    label: 'عيّنة موبايل ب (بيانات تجريبية)',
    category: 'phones',
    specs: { screen: '6.7 بوصة', chip: 'ثماني الأنوية', ram: '12 جيجا', storage: '256 جيجا', battery: '5000 مللي أمبير', camera: '64 ميجابكسل', weight: '198 جرام' },
  },
  {
    label: 'عيّنة لابتوب أ (بيانات تجريبية)',
    category: 'laptops',
    specs: { screen: '15.6 بوصة', chip: 'أربع أنوية', ram: '16 جيجا', storage: '512 جيجا SSD', battery: '6 ساعات', weight: '1.7 كجم' },
  },
  {
    label: 'عيّنة لابتوب ب (بيانات تجريبية)',
    category: 'laptops',
    specs: { screen: '14 بوصة', chip: 'ثماني الأنوية', ram: '8 جيجا', storage: '256 جيجا SSD', battery: '9 ساعات', weight: '1.3 كجم' },
  },
];
for (const c of catalog) {
  const exists = await client.query('select id from device_catalog where label = $1', [c.label]);
  if (exists.rows[0]) continue;
  await client.query(
    `insert into device_catalog (label, category, specs, listed, demo) values ($1,$2,$3,false,true)`,
    [c.label, c.category, JSON.stringify(c.specs)],
  );
}

const buyer = await client.query("select id, name from users where phone = '01000000001'");
const buyer2 = await client.query("select id, name from users where phone = '01000000003'");
const saleListing = await client.query(
  "select id, title, price from listings where store_id = $1 and price > 0 order by price desc limit 1",
  [storeIds['sallahli-store']],
);
const sale = saleListing.rows[0];
if (buyer.rows[0] && sale) {
  const existing = await client.query('select count(*)::int as n from purchase_orders where store_id = $1', [
    storeIds['sallahli-store'],
  ]);
  if (existing.rows[0].n === 0) {
    const amount = Number(sale.price);
    const fee = Math.round(amount * FEE_PCT) / 100;
    const net = Math.round((amount - fee) * 100) / 100;
    const po = await client.query(
      `insert into purchase_orders (code, buyer_id, store_id, listing_id, title, amount, fee_pct, fee, net, method, status, simulated)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'vodafone_cash','paid_demo',true) returning id`,
      ['MALL-DEMO1', buyer.rows[0].id, storeIds['sallahli-store'], sale.id, sale.title, amount, FEE_PCT, fee, net],
    );
    await client.query(
      `insert into wallet_entries (store_id, purchase_id, kind, gross, fee_pct, fee, net, note, simulated)
       values ($1,$2,'sale',$3,$4,$5,$6,'بيع من المنصة',true)`,
      [storeIds['sallahli-store'], po.rows[0].id, amount, FEE_PCT, fee, net],
    );
    await client.query('update wallets set balance = balance + $2, updated_at = now() where store_id = $1', [
      storeIds['sallahli-store'],
      net,
    ]);
    await client.query(
      `insert into store_reviews (store_id, purchase_id, customer_id, rating, body)
       values ($1,$2,$3,5,'الجهاز زي الوصف بالظبط والتسليم كان سريع. (تقييم تجريبي للعرض)')`,
      [storeIds['sallahli-store'], po.rows[0].id, buyer.rows[0].id],
    );
    console.log('seeded one demo sale with a review');
  }
}
if (buyer2.rows[0]) {
  const rev = await client.query('select count(*)::int as n from store_reviews where customer_id = $1', [buyer2.rows[0].id]);
  if (rev.rows[0].n === 0) {
    await client.query(
      `insert into store_reviews (store_id, customer_id, rating, body) values ($1,$2,4,'التعامل محترم والسعر واضح. (تقييم تجريبي للعرض)')`,
      [storeIds['mobile-zone'], buyer2.rows[0].id],
    );
  }
}

// Fix photos on demo rows created by earlier runs so every listing shows its own kind of item.
const imageFixes = [
  ['غسالة أطباق صغيرة (بيانات تجريبية)', '/img/cat-appliances.svg'],
  ['شاشة 24 بوصة (بيانات تجريبية)', '/img/cat-screens.svg'],
  ['شاشة آيفون 13 أصلية', '/img/part-phone-screen.svg'],
  ['شاشة لابتوب Dell 15.6', '/img/part-laptop-screen.svg'],
  ['بطارية آيفون 12 أصلية', '/img/part-phone-battery.svg'],
];
for (const [title, image] of imageFixes) {
  await client.query('update listings set image_url = $2 where title = $1', [title, image]);
}
await client.query("update listings set title = 'سماعة أذن (بيانات تجريبية)' where title = 'سماعة بلوتوث (بيانات تجريبية)'");

// Each demo store gets its own owner account, so the buyer ↔ seller chat has a real
// second side. Demo logins, same demo password as the other demo accounts.
const demoOwnerHash = (await client.query("select password_hash from users where phone = '01000000002'")).rows[0]?.password_hash;
const demoOwners = [
  ['كريم شوقي', '01000000005', 'mobile-zone'],
  ['نور الدين صابر', '01000000006', 'tech-point'],
];
if (demoOwnerHash) {
  for (const [ownerName, ownerPhone, ownerSlug] of demoOwners) {
    let ownerRow = (await client.query('select id from users where phone = $1', [ownerPhone])).rows[0];
    if (!ownerRow) {
      ownerRow = (
        await client.query(
          "insert into users (name, phone, password_hash, role) values ($1,$2,$3,'workshop') returning id",
          [ownerName, ownerPhone, demoOwnerHash],
        )
      ).rows[0];
    }
    await client.query('update stores set owner_id = $2 where slug = $1 and owner_id is null', [ownerSlug, ownerRow.id]);
  }
}

// No demo platform-admin account is seeded on purpose. The admin role has no
// password login (see /api/auth/login) and is granted only to ADMIN_EMAILS through
// Google sign-in, so a shared demo password can never reach the admin area.

const counts = await client.query(
  `select (select count(*) from stores)::int as stores,
          (select count(*) from listings)::int as listings,
          (select count(*) from device_catalog)::int as catalog,
          (select count(*) from purchase_orders)::int as purchases`,
);
console.log('market seed done', counts.rows[0]);
await client.end();
