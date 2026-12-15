import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { getImages } from '@/lib/images';
import { MONEY_DEMO_NOTE, PLATFORM_ROLE } from '@/lib/market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'إزاي تستخدم الموقع — صلّحلي' };

const STEPS = [
  { t: '١ · اعمل حساب', b: 'بموبايلك أو بحساب جوجل، وتقدر توثّق حسابك بعد كده.' },
  { t: '٢ · اختار من المتاجر', b: 'أول الصفحة فيها أسماء المتاجر، وتقدر تتصفح حسب النوع أو تبحث باسم الجهاز.' },
  { t: '٣ · قارن قبل ما تشتري', b: 'تقارن أي جهازين بالمواصفات جنب بعض، حتى لو واحد منهم مش معروض عندنا.' },
  { t: '٤ · ادفع للمنصة', b: 'الدفع بيتم للمنصة، والمنصة بتخصم نسبتها وبتسجل الباقي للمتجر في محفظته.' },
  { t: '٥ · قيّم المتجر', b: 'بعد كل عملية تقدر تحط تقييمك، والتقييم بيظهر في صفحة المتجر.' },
  { t: '٦ · عايز تبيع؟', b: 'من صفحة «بيع جهازك» ترفع جهازك، وفريقنا بيراجعه قبل ما ينشر.' },
];

export default async function HowItWorksPage() {
  const user = await getSessionUser();
  const images = await getImages();

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">دليل سريع</span>
          <h1 className="h2">إزاي تستخدم صلّحلي</h1>
          <p className="muted small">{PLATFORM_ROLE}</p>
        </div>

        <div className="grid g3">
          {STEPS.map((s) => (
            <div key={s.t} className="card stack" style={{ gap: 4 }}>
              <b>{s.t}</b>
              <span className="small dim">{s.b}</span>
            </div>
          ))}
        </div>

        <section className="sect">
          <div className="sect-head">
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">فيديو الشرح</span>
              <h2 className="h2">مكان الفيديو</h2>
            </div>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="photo photo--16x9 video-slot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images.howto_video?.url ?? '/img/shop-interior.jpg'} alt={images.howto_video?.alt ?? 'مكان فيديو الشرح'} />
              <span className="video-slot-tag">مكان الفيديو — لسه هيتصور</span>
            </div>
            <div className="stack" style={{ gap: 6, padding: 14 }}>
              <b>الفيديو بيتحط هنا لما نصوره</b>
              <span className="small dim">
                المكان جاهز ومقاسه 16:9 على الموبايل والديسكتوب. لما الفيديو يخلص بنستبدل الصورة بيه من لوحة الإدارة،
                ومفيش كود هيتغير.
              </span>
            </div>
          </div>
        </section>

        <div className="note note--info small">{MONEY_DEMO_NOTE}</div>

        <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
          <Link className="btn" href="/market">اتفرج على السوق</Link>
          <Link className="btn btn--ghost" href="/sell">بيع جهازك</Link>
          <Link className="btn btn--ghost" href="/compare">قارن جهازين</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
