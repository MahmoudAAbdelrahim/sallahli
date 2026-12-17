import Link from 'next/link';
import { redirect } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import {
  IconBox,
  IconCart,
  IconHeadset,
  IconPin,
  IconShield,
  IconStar,
  IconTag,
  IconUser,
  IconWallet,
} from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حسابي — صلّحلي' };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/account');
  if (user.role === 'workshop') redirect('/dashboard/workshop');
  if (user.role === 'admin') redirect('/admin');

  const [counts, spend, verified, points] = await Promise.all([
    one<{ orders: string; purchases: string }>(
      `select
        (select count(*)::text from orders where customer_id = $1) as orders,
        (select count(*)::text from purchase_orders where buyer_id = $1) as purchases`,
      [user.id],
    ).catch(() => null),
    one<{ total: string }>(
      'select coalesce(sum(amount),0)::text as total from purchase_orders where buyer_id = $1 and status <> $2',
      [user.id, 'canceled'],
    ).catch(() => null),
    one<{ n: string }>('select count(*)::text as n from verifications where user_id = $1', [user.id]).catch(() => null),
    one<{ n: string }>('select count(*)::text as n from store_reviews where customer_id = $1', [user.id]).catch(() => null),
  ]);

  const orderCount = Number(counts?.orders ?? 0);
  const purchaseCount = Number(counts?.purchases ?? 0);
  const reviewCount = Number(points?.n ?? 0);
  const isVerified = Number(verified?.n ?? 0) > 0;
  const earned = Math.floor(Number(spend?.total ?? 0) / 10) + reviewCount * 20;

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <h1 className="h2" style={{ marginBottom: 12 }}>حسابي</h1>

        <div className="card row" style={{ gap: 12, marginBottom: 12 }}>
          <span className="review-avatar" style={{ width: 44, height: 44, fontSize: 16 }}>{user.name.slice(0, 1)}</span>
          <div className="grow stack" style={{ gap: 2 }}>
            <b>{user.name}</b>
            <span className="tiny dim">{user.phone}</span>
            <span className={`badge ${isVerified ? 'badge--ok' : 'badge--warn'}`} style={{ alignSelf: 'flex-start' }}>
              {isVerified ? 'موثّق (تجريبي)' : 'التوثيق ناقص خطوة'}
            </span>
          </div>
          <Link className="icon-btn" href="/dashboard" aria-label="لوحة الحساب"><IconUser size={17} /></Link>
        </div>

        <div className="balance-card" style={{ marginBottom: 12 }}>
          <div className="row between">
            <span className="bc-label">نقاطي</span>
            <span className="bc-chip"><IconStar size={12} /> مستوى فضي</span>
          </div>
          <div className="bc-value num">{earned} نقطة</div>
          <div className="bc-note">= {egp(Math.round(earned / 10))} لو حوّلتها لمحفظة تجريبية · النقاط عيّنة للعرض</div>
          <div className="bc-actions">
            <Link className="bc-btn" href="/points"><IconStar size={14} /> نقاطي والكاش باك</Link>
            <Link className="bc-btn bc-btn--solid" href="/offers"><IconTag size={14} /> العروض</Link>
          </div>
        </div>

        <div className="menu-list" style={{ marginBottom: 12 }}>
          <Link className="menu-row" href="/orders">
            <span className="mr-icon"><IconBox size={17} /></span>
            <span className="mr-body"><b>طلباتي</b><span>{orderCount} طلب صيانة · {purchaseCount} عملية شراء</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
          <Link className="menu-row" href="/notifications">
            <span className="mr-icon"><IconCart size={17} /></span>
            <span className="mr-body"><b>الإشعارات</b><span>آخر التحديثات على طلباتك</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
          <Link className="menu-row" href="/warranty">
            <span className="mr-icon"><IconShield size={17} /></span>
            <span className="mr-body"><b>الضمان والاسترجاع</b><span>شروط الضمان في النموذج التجريبي</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
          <Link className="menu-row" href="/sell">
            <span className="mr-icon"><IconWallet size={17} /></span>
            <span className="mr-body"><b>بيع جهازك</b><span>انشر إعلان مستعمل في دقيقة</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
          <Link className="menu-row" href="/support">
            <span className="mr-icon"><IconHeadset size={17} /></span>
            <span className="mr-body"><b>المساعدة والدعم</b><span>شات مع فريق المنصة</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
          <Link className="menu-row" href="/dashboard">
            <span className="mr-icon"><IconPin size={17} /></span>
            <span className="mr-body"><b>لوحة الحساب</b><span>طلبات الصيانة والشات مع الفني</span></span>
            <span className="dim" aria-hidden="true">›</span>
          </Link>
        </div>

        <div className="note small">
          المحفظة والنقاط في النسخة التجريبية أرقام عرض محسوبة من عمليات تجريبية، ومفيش فلوس حقيقية بتتحول.
        </div>
      </main>
      <Footer />
    </>
  );
}
