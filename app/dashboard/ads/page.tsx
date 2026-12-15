import { requireUser } from '@/lib/auth';
import { one, q } from '@/lib/db';
import { egp, day } from '@/lib/format';
import { AD_PRICING_NOTE, MONEY_DEMO_NOTE } from '@/lib/market';
import AdsForm from '@/components/AdsForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الإعلانات — صلّحلي' };

export default async function AdsPage() {
  const user = await requireUser('workshop');
  const store = await one<{ id: string }>('select id from stores where owner_id = $1 limit 1', [user.id]);
  const [plans, subs, wallet] = await Promise.all([
    q<{ id: string; name: string; price: string; days: number; blurb: string | null }>(
      'select id, name, price, days, blurb from ad_plans order by price',
    ),
    store
      ? q<{ id: string; name: string; status: string; ends_at: string }>(
          `select s.id, p.name, s.status, s.ends_at from ad_subscriptions s
             join ad_plans p on p.id = s.plan_id where s.store_id = $1 order by s.started_at desc limit 5`,
          [store.id],
        )
      : Promise.resolve([]),
    store ? one<{ balance: string }>('select balance from wallets where store_id = $1', [store.id]) : Promise.resolve(null),
  ]);

  const balance = Number(wallet?.balance ?? 0);

  return (
    <div className="stack" style={{ gap: 14, paddingTop: 16, paddingBottom: 20 }}>
      <div className="stack" style={{ gap: 2 }}>
        <h1 className="h2">إعلانات المتجر</h1>
        <span className="small dim">اشتراكات شهرية اختيارية بتخلي المتجر يظهر في المقدمة.</span>
      </div>

      <div className="card row between">
        <span className="small">رصيد المحفظة</span>
        <b className="num">{egp(balance)}</b>
      </div>

      <div className="note small">{MONEY_DEMO_NOTE}</div>
      <div className="note note--info small">{AD_PRICING_NOTE}</div>

      {store ? <AdsForm plans={plans} balance={balance} /> : <div className="empty">مفيش متجر مربوط بحسابك.</div>}

      {subs.length > 0 && (
        <div className="card stack" style={{ gap: 6 }}>
          <b className="small">اشتراكاتك</b>
          {subs.map((s) => (
            <div key={s.id} className="row between small">
              <span>{s.name}</span>
              <span className={`badge ${s.status === 'active' ? 'badge--ok' : 'badge--muted'}`}>{s.status === 'active' ? 'شغال' : 'خلص'}</span>
              <span className="tiny dim">لحد {day(s.ends_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
