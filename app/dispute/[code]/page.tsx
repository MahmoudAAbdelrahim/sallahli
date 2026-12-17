import Link from 'next/link';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconAlert, IconChat, IconCheck } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { DEMO_NOTE, DISPUTE_REASONS } from '@/lib/demo';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'نزاع على طلب — صلّحلي' };

export default async function DisputePage({ params }: { params: Promise<{ code: string }> }) {
  const user = await getSessionUser();
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).slice(0, 20);

  if (!user) {
    return (
      <>
        <TopBar user={null} />
        <main className="shell" style={{ paddingTop: 16, paddingBottom: 30 }}>
          <h1 className="h2" style={{ marginBottom: 12 }}>نزاع على طلب</h1>
          <div className="card stack" style={{ gap: 10 }}>
            <b>محتاج تدخل الأول</b>
            <Link className="btn btn--sm" href={`/login?next=/dispute/${code}`} style={{ alignSelf: 'flex-start' }}>دخول</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const order = await one<{
    id: string;
    code: string;
    device_type: string;
    fault: string;
    status: string;
    quote: string | null;
    final_total: string | null;
    created_at: string;
  }>(
    `select id, code, device_type, fault, status, quote, final_total, created_at
       from orders where code = $1 and customer_id = $2 limit 1`,
    [code, user.id],
  );
  if (!order) notFound();

  const amount = Number(order.final_total ?? order.quote ?? 0);

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30, maxWidth: 640 }}>
        <div className="row between" style={{ marginBottom: 4 }}>
          <h1 className="h2">النزاع</h1>
          <span className="badge badge--warn">قيد المراجعة</span>
        </div>
        <p className="small dim" style={{ marginBottom: 12 }}>
          اتفتح {when(order.created_at)} · أوردر <span className="mono">{order.code}</span> · بيانات تجريبية
        </p>

        <div className="note note--info small row" style={{ gap: 8, marginBottom: 12 }}>
          <IconAlert size={16} /> قيد المراجعة من المنصة · المبلغ محتجز 24 ساعة لحد القرار (نموذج عرض).
        </div>

        <div className="card row" style={{ gap: 12, marginBottom: 12 }}>
          <div className="grow stack" style={{ gap: 2 }}>
            <b className="small">{order.device_type} · {order.fault}</b>
            <span className="tiny dim">{order.code}</span>
          </div>
          <span className="badge badge--muted num">{egp(amount)}</span>
        </div>

        <div className="card stack" style={{ gap: 8, marginBottom: 12 }}>
          <b className="small">سبب النزاع</b>
          <div className="pill-row pill-row--wrap">
            {DISPUTE_REASONS.map((r, i) => (
              <span key={r} className={`chip${i === 0 ? ' chip--on' : ''}`}>{r}</span>
            ))}
          </div>
          <span className="tiny dim">الاختيار ده للعرض بس، مفيش نزاع حقيقي بيتفتح في النسخة التجريبية.</span>
        </div>

        <div className="card stack" style={{ gap: 10, marginBottom: 12 }}>
          <b className="small row" style={{ gap: 6 }}><IconChat size={14} /> المحادثة</b>
          <div className="bubble">البطارية طلعت 89% مش 92% زي الشهادة، وفي خدش في الظهر.</div>
          <div className="bubble bubble--mine">الخدش موجود في الصور المرفقة. البطارية اتقاست على 89%، وممكن نخصم 150 ج.م.</div>
        </div>

        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn btn--sm" href="/support">أضيف دليل عبر الدعم</Link>
          <Link className="btn btn--sm btn--ghost" href={`/inspection/${order.code}`}>شهادة الفحص</Link>
          <Link className="btn btn--sm btn--ghost" href="/orders">طلباتي</Link>
        </div>

        <div className="note small" style={{ marginTop: 12 }}>
          <span className="row" style={{ gap: 6, marginBottom: 4 }}><IconCheck size={14} /> مفيش خصم أو تحويل بيحصل من الشاشة دي.</span>
          {DEMO_NOTE}
        </div>
      </main>
      <Footer />
    </>
  );
}
