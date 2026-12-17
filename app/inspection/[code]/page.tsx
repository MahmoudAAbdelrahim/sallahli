import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconAlert, IconCheck, IconDoc, IconShield } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { INSPECTION_CHECKS, DEMO_NOTE } from '@/lib/demo';
import { day } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'شهادة فحص الجهاز — صلّحلي' };

export default async function InspectionPage({ params }: { params: Promise<{ code: string }> }) {
  const user = await getSessionUser();
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).slice(0, 20);

  const order = await one<{
    id: string;
    code: string;
    device_type: string;
    brand: string | null;
    model: string | null;
    fault: string;
    status: string;
    warranty_months: number;
    created_at: string;
    delivered_at: string | null;
  }>(
    `select id, code, device_type, brand, model, fault, status, warranty_months, created_at, delivered_at
       from orders where code = $1 limit 1`,
    [code],
  );
  if (!order) notFound();

  const passed = INSPECTION_CHECKS.filter((c) => c.ok).length;
  const total = INSPECTION_CHECKS.length;
  const score = Math.round((passed / total) * 20);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30, maxWidth: 640 }}>
        <div className="row between" style={{ marginBottom: 8 }}>
          <h1 className="h2">شهادة فحص الجهاز</h1>
          <IconDoc size={20} />
        </div>
        <p className="small dim" style={{ marginBottom: 12 }}>
          أوردر <span className="mono">{order.code}</span> · {day(order.delivered_at ?? order.created_at)} · بيانات تجريبية
        </p>

        <div className="balance-card" style={{ marginBottom: 12 }}>
          <div className="row between">
            <span className="bc-label">فحص {total} نقطة</span>
            <span className="bc-chip">موثّقة</span>
          </div>
          <div className="bc-value num">{score}<span style={{ fontSize: 16, opacity: 0.8 }}> / 20</span></div>
          <div className="bc-note">اتعمل قبل الشحن · بواسطة متجر المنصة</div>
        </div>

        <div className="card stack" style={{ gap: 4, marginBottom: 12 }}>
          <b>{order.device_type} {order.brand ? `· ${order.brand}` : ''} {order.model ?? ''}</b>
          <span className="tiny dim">العطل المسجل: {order.fault}</span>
          <span className="tiny dim">الرقم التسلسلي مش متسجل في النسخة التجريبية</span>
        </div>

        <div className="card" style={{ marginBottom: 12 }}>
          {INSPECTION_CHECKS.map((c) => (
            <div key={c.label} className="cert-row">
              <span>{c.label}</span>
              {c.ok ? (
                <span className="cr-ok"><IconCheck size={14} /> {c.value ?? 'سليم'}</span>
              ) : (
                <span className="cr-warn"><IconAlert size={14} /> {c.value ?? 'ملاحظة'}</span>
              )}
            </div>
          ))}
        </div>

        <div className="stat-row" style={{ marginBottom: 12 }}>
          <div className="stat-tile"><b className="num">{order.warranty_months}</b><span>شهور ضمان</span></div>
          <div className="stat-tile"><b className="num">{total - passed}</b><span>ملاحظات</span></div>
          <div className="stat-tile"><b className="num">{passed}</b><span>مطابق</span></div>
        </div>

        <div className="card stack" style={{ gap: 8 }}>
          <b className="small row" style={{ gap: 6 }}><IconShield size={14} /> الشهادة جزء من ضمان المنصة</b>
          <span className="small muted">الشهادة مرتبطة بالطلب، وبتتبعت مع الجهاز. تقدر تشوف شروط الضمان كاملة من صفحة الضمان.</span>
          <div className="row wrap" style={{ gap: 8 }}>
            <Link className="btn btn--sm btn--ghost" href="/warranty">الضمان والاسترجاع</Link>
            <Link className="btn btn--sm btn--ghost" href={`/rate/${order.code}`}>قيّم التجربة</Link>
          </div>
        </div>

        <div className="note small" style={{ marginTop: 12 }}>{DEMO_NOTE}</div>
      </main>
      <Footer />
    </>
  );
}
