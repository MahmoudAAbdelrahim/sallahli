import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconArrow, IconCamera, IconCheck, IconShield, IconStar, IconTruck, IconWrench } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { getImages } from '@/lib/images';
import HowToBanner from '@/components/HowToBanner';
import { CATEGORIES } from '@/lib/market';
import { q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';

type ListingRow = {
  id: string;
  title: string;
  price: string;
  area: string | null;
  condition: string | null;
  image_url: string | null;
  verified: boolean;
  store_name: string | null;
  store_slug: string | null;
};
type StoreRow = {
  id: string;
  name: string;
  slug: string;
  rating: string | null;
  logo_url: string | null;
  demo: boolean;
  listings: number;
};
type TechRow = { id: string; name: string; specialty: string | null; rating: string | null; jobs_done: number };

export default async function HomePage() {
  const user = await getSessionUser();
  const images = await getImages();

  let listings: ListingRow[] = [];
  let techs: TechRow[] = [];
  let stores: StoreRow[] = [];
  let counts = { orders: 0, delivered: 0, customers: 0 };
  try {
    listings = await q<ListingRow>(
      `select l.id, l.title, l.price, l.area, l.condition, l.image_url, l.verified,
              s.name as store_name, s.slug as store_slug
         from listings l left join stores s on s.id = l.store_id
        where l.status = 'active' and l.for_sale
        order by l.featured desc, l.created_at desc limit 4`,
    );
    stores = await q<StoreRow>(
      `select s.id, s.name, s.slug, s.logo_url, s.demo,
              (select count(*) from listings l
                where l.store_id = s.id and l.status = 'active' and l.for_sale)::int as listings,
              (select round(avg(r.rating)::numeric, 1)::text from store_reviews r where r.store_id = s.id) as rating
         from stores s order by s.verified desc, s.created_at limit 6`,
    );
    techs = await q<TechRow>(
      'select id, name, specialty, rating, jobs_done from technicians where active = true order by jobs_done desc limit 3',
    );
    const [row] = await q<{ orders: string; delivered: string; customers: string }>(
      `select (select count(*) from orders)::text as orders,
              (select count(*) from orders where status = 'delivered')::text as delivered,
              (select count(*) from users where role = 'customer')::text as customers`,
    );
    if (row) counts = { orders: Number(row.orders), delivered: Number(row.delivered), customers: Number(row.customers) };
  } catch {
    // fresh database, home still renders
  }

  const services = [
    { slot: 'service_screen', title: 'شاشات', body: 'شاشة أصلية أو بديلة بدرجات واضحة، وضمان مكتوب على القطعة.' },
    { slot: 'service_battery', title: 'بطاريات', body: 'بطارية بسعة حقيقية متقاسية قدامك قبل التركيب.' },
    { slot: 'service_water', title: 'بوردات ودخول مية', body: 'تنظيف ultrasonic وإصلاح بوردة بميكروسكوب.' },
    { slot: 'service_laptop', title: 'لابتوبات', body: 'شاشة، كيبورد، هارد، تبريد، وتنظيف كامل.' },
  ];

  const steps = [
    { t: 'اوصف العطل', b: 'نوع الجهاز والعطل في دقيقة، وتشوف تقدير السعر على طول.' },
    { t: 'نستلم من البيت', b: 'مندوب يمر عليك، أو تسلّم في المركز.' },
    { t: 'فحص وسعر مكتوب', b: 'تشوف الفحص والسعر النهائي وتوافق قبل أي شغل.' },
    { t: 'استلام بضمان', b: 'صور قبل وبعد، ضمان 3 شهور، وتقييم للفني.' },
  ];

  return (
    <>
      <TopBar user={user} />
      <main className="shell">
        <HowToBanner />
        <section className="sect" style={{ marginTop: 12 }}>
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">المتاجر</span>
              <h2 className="h2">متاجر بتبيع في صلّحلي</h2>
            </div>
            <Link className="link small" href="/stores">كل المتاجر</Link>
          </div>
          <div className="grid g3">
            {stores.map((s) => (
              <Link key={s.id} href={`/stores/${s.slug}`} className="store-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="store-mark" src={s.logo_url ?? '/img/store-sallahli.svg'} alt={s.name} />
                <div className="store-card-body">
                  <b className="small">{s.name}</b>
                  <span className="tiny dim">
                    {s.listings} جهاز معروض{s.rating ? ` · ★ ${s.rating}` : ''}
                  </span>
                </div>
                {s.demo && <span className="badge badge--muted tiny">بيانات تجريبية</span>}
              </Link>
            ))}
            {stores.length === 0 && <div className="empty">المتاجر بتتسجل دلوقتي.</div>}
          </div>
        </section>

        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">أسيوط · صيانة موثقة</span>
            <h1 className="h1">جهازك بايظ؟ ابعته من البيت واستلمه شغّال بضمان.</h1>
            <p className="lead">
              فني موثّق يستلم الجهاز من باب البيت، فحص وسعر قبل ما نلمسه، ضمان 3 شهور، وصور قبل وبعد.
              وتتابع كل خطوة من الموبايل.
            </p>
            <div className="hero-actions">
              <Link className="btn" href="/repair">اطلب صيانة</Link>
              <Link className="btn btn--ghost" href="/track">تتبّع طلب</Link>
            </div>
            <div className="trust">
              <span><b>{counts.orders}</b> طلب صيانة</span>
              <span><b>{counts.delivered}</b> إصلاح اتسلّم</span>
              <span><b>3</b> شهور ضمان</span>
            </div>
          </div>
          <div className="hero-art">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images.hero_main?.url ?? '/img/hero-tech.jpg'} alt={images.hero_main?.alt ?? 'فني بيصلّح موبايل'} />
            <div className="hero-float">
              <span className="brand-mark" style={{ width: 30, height: 30, borderRadius: 9 }}>
                <IconShield size={15} />
              </span>
              <div className="grow">
                <b className="small">ضمان مكتوب 3 شهور</b>
                <div className="tiny dim">على الإصلاح والقطعة</div>
              </div>
            </div>
          </div>
        </section>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">المول</span>
              <h2 className="h2">اختار نوع الجهاز</h2>
            </div>
            <Link className="link small" href="/market">كل المعروض</Link>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <Link key={c.key} href={`/market?cat=${c.key}`} className="cat-tile">
                {c.label}
                <span>اتفرج على المعروض</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">الخدمات</span>
              <h2 className="h2">بنصلّح إيه</h2>
            </div>
            <Link className="link small" href="/pricing">شوف دليل الأسعار</Link>
          </div>
          <div className="grid g4">
            {services.map((s) => (
              <div key={s.slot} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="photo photo--4x3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={images[s.slot]?.url ?? '/img/bench-repair.jpg'} alt={images[s.slot]?.alt ?? s.title} />
                </div>
                <div className="stack" style={{ gap: 4, padding: 14 }}>
                  <b>{s.title}</b>
                  <span className="small dim">{s.body}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">الطريقة</span>
              <h2 className="h2">أربع خطوات وخلاص</h2>
            </div>
          </div>
          <div className="grid g4">
            {steps.map((s, i) => (
              <div key={s.t} className="card step">
                <span className="step-n">{i + 1}</span>
                <div className="stack" style={{ gap: 2 }}>
                  <b>{s.t}</b>
                  <span className="small dim">{s.b}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">السوق</span>
              <h2 className="h2">أجهزة وقطع غيار</h2>
            </div>
            <Link className="link small" href="/market">كل المعروض</Link>
          </div>
          <div className="grid g4">
            {listings.map((l) => (
              <Link key={l.id} href={`/market/${l.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="photo photo--1x1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.image_url ?? '/img/listing-phone.jpg'} alt={l.title} />
                </div>
                <div className="stack" style={{ gap: 4, padding: 12 }}>
                  <b className="small">{l.title}</b>
                  <span className="small dim">{l.condition}{l.store_name ? ` · ${l.store_name}` : l.area ? ` · ${l.area}` : ''}</span>
                  <b className="num">{egp(l.price)}</b>
                </div>
              </Link>
            ))}
            {listings.length === 0 && <div className="empty">السوق بيتجهز.</div>}
          </div>
        </section>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">فنيين المحل</span>
              <h2 className="h2">فنيين الورشة</h2>
            </div>
            <Link className="link small" href="/technicians">كل الفنيين</Link>
          </div>
          <div className="grid g3">
            {techs.map((t) => (
              <div key={t.id} className="card row">
                <span className="brand-mark" style={{ borderRadius: 14 }}><IconWrench size={18} /></span>
                <div className="grow">
                  <b>{t.name}</b>
                  <div className="small dim">{t.specialty} · {t.jobs_done} شغلانة</div>
                </div>
                <span className="badge badge--warn"><IconStar size={12} /> {t.rating ?? '—'}</span>
              </div>
            ))}
            {techs.length === 0 && <div className="empty">الفريق بيتسجل.</div>}
          </div>
        </section>

        <section className="sect">
          <div className="card card--pad-lg" style={{ display: 'grid', gap: 18, alignItems: 'center', padding: 0, overflow: 'hidden' }}>
            <div className="photo photo--wide" style={{ borderRadius: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images.cta_banner?.url ?? '/img/workbench-tools.jpg'} alt={images.cta_banner?.alt ?? 'أدوات صيانة'} />
            </div>
            <div className="stack" style={{ gap: 10, padding: '0 18px 22px' }}>
              <h2 className="h2">جهازك في إيد أمينة من أول مكالمة</h2>
              <p className="muted small">
                سجّل حسابك، اطلب الصيانة، وتابع كل خطوة: الفحص، السعر، الشغل، والتسليم بالضمان. وكلّم الفني في شات واحد مربوط بالطلب.
              </p>
              <div className="row wrap" style={{ gap: 8 }}>
                <Link className="btn" href="/register">اعمل حساب</Link>
                <Link className="btn btn--ghost" href="/track">عندي طلب بالفعل</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sect">
          <div className="grid g4">
            {[
              { icon: <IconShield size={16} />, t: 'ضمان مكتوب', b: '3 شهور على الإصلاح والقطعة.' },
              { icon: <IconCamera size={16} />, t: 'صور قبل وبعد', b: 'محفوظة في الطلب نفسه.' },
              { icon: <IconTruck size={16} />, t: 'استلام من البيت', b: 'في نفس اليوم داخل أسيوط.' },
              { icon: <IconCheck size={16} />, t: 'سعر قبل الشغل', b: 'مفيش مفاجآت في الفاتورة.' },
            ].map((x) => (
              <div key={x.t} className="card row">
                <span className="badge">{x.icon}</span>
                <div className="stack" style={{ gap: 1 }}>
                  <b className="small">{x.t}</b>
                  <span className="tiny dim">{x.b}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <Link className="btn" href="/repair">
            ابدأ طلب صيانة <IconArrow size={16} />
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
