import Link from 'next/link';
import Footer from '@/components/Footer';
import StatusBadge from '@/components/StatusBadge';
import TopBar from '@/components/TopBar';
import TrackForm from '@/components/TrackForm';
import { IconClock, IconPin, IconTruck } from '@/components/Icons';
import { COURIER, ORDER_STEPS } from '@/lib/demo';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { STATUS_FLOW, STATUS_HINT, STATUS_LABEL, progressPercent, type OrderStatus } from '@/lib/domain';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تتبع طلب — صلّحلي' };

type TrackRow = {
  id: string;
  code: string;
  device_type: string;
  fault: string;
  status: OrderStatus;
  quote: string | null;
  final_total: string | null;
  created_at: string;
  technician_name: string | null;
  workshop_name: string | null;
};

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const user = await getSessionUser();
  const { code } = await searchParams;
  const clean = (code ?? '').trim().toUpperCase();

  let order: TrackRow | null = null;
  let events: { status: OrderStatus; note: string | null; created_at: string }[] = [];
  if (clean) {
    const rows = await q<TrackRow>(
      `select o.id, o.code, o.device_type, o.fault, o.status, o.quote, o.final_total, o.created_at,
              t.name as technician_name, w.name as workshop_name
         from orders o
         left join technicians t on t.id = o.technician_id
         left join workshops w on w.id = o.workshop_id
        where upper(o.code) = $1 limit 1`,
      [clean],
    );
    order = rows[0] ?? null;
    if (order) {
      events = await q<{ status: OrderStatus; note: string | null; created_at: string }>(
        'select status, note, created_at from order_events where order_id = $1 order by created_at asc',
        [order.id],
      );
    }
  }

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 18, paddingBottom: 30 }}>
        <div className="stack" style={{ gap: 6, marginBottom: 14 }}>
          <span className="eyebrow">متابعة</span>
          <h1 className="h2">تتبّع طلبك</h1>
          <p className="muted small">اكتب كود الطلب اللي وصلك بعد ما سجّلت الطلب.</p>
        </div>
        <div style={{ maxWidth: 560 }}>
          <TrackForm initial={clean} />
        </div>

        {clean && !order && (
          <div className="note note--err" style={{ marginTop: 14 }}>
            مفيش طلب بالكود {clean}. راجع الكود أو اتصل بينا.
          </div>
        )}

        {order && (
          <>
            <div className="card stack" style={{ gap: 8, marginTop: 14 }}>
              <div className="row between">
                <b className="small row" style={{ gap: 6 }}><IconTruck size={15} /> حالة الاستلام</b>
                <span className="badge badge--muted">بيانات تجريبية</span>
              </div>
              <div className="tl-h">
                {ORDER_STEPS.map((step, i) => {
                  const currentIdx = order.status === 'delivered' ? 3 : ['ready', 'repairing', 'approved'].includes(order.status) ? 2 : 1;
                  return (
                    <div key={step} className={`tl-h-step${i < currentIdx ? ' tl-h-step--done' : i === currentIdx ? ' tl-h-step--now' : ''}`}>
                      <span className="tl-h-dot" />
                      <b>{step}</b>
                    </div>
                  );
                })}
              </div>
              <div className="row" style={{ gap: 10 }}>
                <span className="review-avatar"><IconTruck size={15} /></span>
                <div className="grow stack" style={{ gap: 1 }}>
                  <b className="small">{COURIER.name}</b>
                  <span className="tiny dim">★ {COURIER.rating} · {COURIER.trips} رحلة · عيّنة للعرض</span>
                </div>
              </div>
              <span className="tiny dim row" style={{ gap: 4 }}><IconPin size={12} /> العنوان بيظهر للمندوب بعد التأكيد</span>
              <span className="tiny dim row" style={{ gap: 4 }}><IconClock size={12} /> المواعيد المتفق عليها من الفني</span>
            </div>

          <div className="dash-grid dash-grid--2" style={{ marginTop: 18 }}>
            <div className="card stack" style={{ gap: 12 }}>
              <div className="row between">
                <div className="stack" style={{ gap: 2 }}>
                  <span className="small dim mono">{order.code}</span>
                  <b>{order.device_type} · {order.fault}</b>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 999 }}>
                <div style={{ height: 8, width: `${progressPercent(order.status)}%`, background: 'var(--violet)', borderRadius: 999 }} />
              </div>
              <p className="small muted">{STATUS_HINT[order.status]}</p>
              <div className="kv"><span>الورشة</span><b>{order.workshop_name ?? 'صلّحلي'}</b></div>
              <div className="kv"><span>الفني</span><b>{order.technician_name ?? 'لسه بيتعين'}</b></div>
              <div className="kv"><span>السعر</span><b>{order.final_total ? egp(order.final_total) : order.quote ? egp(order.quote) : 'بعد الفحص'}</b></div>
              <div className="kv"><span>تاريخ الطلب</span><b>{when(order.created_at)}</b></div>
              <Link className="btn btn--ghost" href="/login">ادخل على حسابك للشات</Link>
            </div>

            <div className="card stack" style={{ gap: 10 }}>
              <span className="card-title">سجل الطلب</span>
              <div className="timeline">
                {STATUS_FLOW.map((s) => {
                  const hit = events.find((e) => e.status === s);
                  const idx = STATUS_FLOW.indexOf(s);
                  const currentIdx = STATUS_FLOW.indexOf(order.status);
                  const state = hit ? 'done' : idx === currentIdx ? 'now' : 'todo';
                  return (
                    <div key={s} className={`tl-item tl-item--${state}`}>
                      <div className="tl-rail">
                        <span className="tl-dot" />
                        <span className="tl-line" />
                      </div>
                      <div className="tl-body">
                        <b className={hit || idx === currentIdx ? '' : 'dim'} style={{ fontSize: 14 }}>{STATUS_LABEL[s]}</b>
                        {hit && (
                          <div className="tiny dim">
                            {when(hit.created_at)}
                            {hit.note ? ` · ${hit.note}` : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
