import Link from 'next/link';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';
import { IconBell, IconBox, IconTag, IconUser } from '@/components/Icons';
import { getSessionUser } from '@/lib/auth';
import { q } from '@/lib/db';
import { egp, when } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الإشعارات — صلّحلي' };

type Note = {
  id: string;
  kind: 'order' | 'purchase' | 'account';
  title: string;
  body: string;
  href: string;
  at: string;
};

const TABS = [
  { key: 'all', label: 'الكل' },
  { key: 'orders', label: 'الطلبات' },
  { key: 'account', label: 'الحساب' },
];

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getSessionUser();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? sp.tab! : 'all';

  let notes: Note[] = [];
  if (user) {
    const orders = await q<{ id: string; code: string; status: string; device_type: string; created_at: string; updated_at: string }>(
      `select id, code, status, device_type, created_at, updated_at from orders
        where customer_id = $1 order by updated_at desc limit 12`,
      [user.id],
    ).catch(() => []);
    const purchases = await q<{ id: string; code: string; title: string; amount: string; created_at: string }>(
      `select id, code, title, amount, created_at from purchase_orders
        where buyer_id = $1 order by created_at desc limit 12`,
      [user.id],
    ).catch(() => []);

    const list: Note[] = [
      ...orders.map<Note>((o) => ({
        id: `o-${o.id}`,
        kind: 'order',
        title: `طلب صيانة ${o.device_type}`,
        body: `آخر تحديث على الطلب ${o.code}. تابع الخطوات من صفحة الطلب.`,
        href: `/dashboard/orders/${o.id}`,
        at: o.updated_at,
      })),
      ...purchases.map<Note>((p) => ({
        id: `p-${p.id}`,
        kind: 'purchase',
        title: `أوردر ${p.title}`,
        body: `العملية ${p.code} بمبلغ ${egp(p.amount)} (دفع تجريبي).`,
        href: `/purchase/${p.id}`,
        at: p.created_at,
      })),
      {
        id: 'acc-verify',
        kind: 'account',
        title: 'حسابك',
        body: 'التوثيق في النسخة التجريبية بيتم على مراحل، ومفيش مستندات حقيقية بتتجمع.',
        href: '/account',
        at: new Date().toISOString(),
      },
    ];
    notes = list.sort((a, b) => (a.at < b.at ? 1 : -1));
  }

  const filtered = notes.filter((n) => (tab === 'all' ? true : tab === 'orders' ? n.kind !== 'account' : n.kind === 'account'));
  const icon = (kind: Note['kind']) =>
    kind === 'order' ? <IconBox size={16} /> : kind === 'purchase' ? <IconTag size={16} /> : <IconUser size={16} />;

  return (
    <>
      <TopBar user={user} />
      <main className="shell" style={{ paddingTop: 14, paddingBottom: 30 }}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <h1 className="h2">الإشعارات</h1>
          <IconBell size={20} />
        </div>

        <div className="seg" style={{ marginBottom: 12 }}>
          {TABS.map((t) => (
            <Link key={t.key} href={`/notifications?tab=${t.key}`} aria-current={tab === t.key ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </div>

        {!user && (
          <div className="card stack" style={{ gap: 10 }}>
            <b>محتاج تدخل الأول</b>
            <p className="small muted">الإشعارات بتتجمع من طلباتك ومشترياتك، فمحتاجة حساب.</p>
            <Link className="btn btn--sm" href="/login?next=/notifications" style={{ alignSelf: 'flex-start' }}>دخول</Link>
          </div>
        )}

        {user && (
          <div className="list">
            {filtered.map((n) => (
              <Link key={n.id} href={n.href} className="item item--link" style={{ alignItems: 'flex-start' }}>
                <span className="mr-icon" style={{ width: 34, height: 34, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--violet-wash)', color: 'var(--violet)' }}>
                  {icon(n.kind)}
                </span>
                <span className="grow stack" style={{ gap: 2 }}>
                  <b className="small">{n.title}</b>
                  <span className="tiny dim">{n.body}</span>
                  <span className="tiny dim">{when(n.at)}</span>
                </span>
                <span className="dot" style={{ color: 'var(--violet)' }} aria-hidden="true" />
              </Link>
            ))}
            {filtered.length === 0 && <div className="empty">مفيش إشعارات في التصنيف ده.</div>}
          </div>
        )}

        <div className="note small" style={{ marginTop: 14 }}>
          الإشعارات دي متجمعة من بيانات حسابك على المنصة، مش إشعارات دفع أو شحن حقيقية.
        </div>
      </main>
      <Footer />
    </>
  );
}
