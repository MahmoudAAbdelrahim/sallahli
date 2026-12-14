import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { getSessionUser } from '@/lib/auth';
import { PRICE_GUIDE } from '@/lib/domain';
import { num } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'دليل الأسعار — صلّحلي' };

export default async function PricingPage() {
  const user = await getSessionUser();
  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 16 }}>
          <span className="eyebrow">الأسعار</span>
          <h1 className="h2">دليل أسعار مبدئي</h1>
          <p className="muted small">
            الأرقام دي تقديرية من واقع شغل الورشة. السعر النهائي بيتحدد بعد الفحص، وبيتبعتلك في الشات وتوافق عليه قبل أي شغل.
          </p>
        </div>

        <div className="grid g2">
          {PRICE_GUIDE.map((d) => (
            <div key={d.device} className="card stack" style={{ gap: 8 }}>
              <b className="h3">{d.device}</b>
              {d.faults.map((f) => (
                <div key={f.name} className="kv">
                  <span>{f.name}</span>
                  <b className="num">{num(f.min)} – {num(f.max)} ج.م</b>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="card card--pad-lg stack" style={{ gap: 10, marginTop: 18 }}>
          <b className="h3">إيه اللي بيأثر على السعر</b>
          <ul className="stack small muted" style={{ gap: 6 }}>
            <li>· نوع القطعة: أصلية، خدمة، أو بديلة — وبنكتبها في العرض.</li>
            <li>· حالة الجهاز من جوه (بوردات أو دخول مية بتزود الشغل).</li>
            <li>· تكلفة الاستلام من البيت 25 جنيه لو اخترتها.</li>
            <li>· الضمان 3 شهور على الإصلاح والقطعة في كل الحالات.</li>
          </ul>
          <Link className="btn" href="/repair">اطلب صيانة واعرف سعرك</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
