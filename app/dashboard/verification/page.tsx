import { requireUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { when } from '@/lib/format';
import { VERIFY_DEMO_NOTE } from '@/lib/market';
import VerificationForm from '@/components/VerificationForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'التوثيق — صلّحلي' };

const METHOD_LABEL: Record<string, string> = {
  face: 'بطاقة + تعرف على الوجه',
  id_selfie: 'بطاقة + سيلفي بدون تعرف على الوجه',
};

export default async function VerificationPage() {
  const user = await requireUser();
  const last = await one<{ method: string; status: string; created_at: string }>(
    'select method, status, created_at from verifications where user_id = $1 order by created_at desc limit 1',
    [user.id],
  );

  return (
    <div className="stack" style={{ gap: 14, paddingTop: 16, paddingBottom: 20, maxWidth: 720 }}>
      <div className="stack" style={{ gap: 2 }}>
        <h1 className="h2">توثيق الحساب</h1>
        <span className="small dim">التوثيق بيقلل المشاكل بين البايع والشاري، وهو اختياري في التجربة.</span>
      </div>

      <div className="card row" style={{ gap: 10 }}>
        <span className={`badge ${last?.status === 'approved_demo' ? 'badge--ok' : 'badge--muted'}`}>
          {last?.status === 'approved_demo' ? 'موثّق (تجريبي)' : 'مش موثّق'}
        </span>
        <span className="small dim">
          {last
            ? `آخر محاولة: ${METHOD_LABEL[last.method] ?? last.method} · ${when(last.created_at)}`
            : 'لسه محصلش توثيق.'}
        </span>
      </div>

      <div className="note note--info small">{VERIFY_DEMO_NOTE}</div>

      <VerificationForm />

      <div className="card stack" style={{ gap: 6 }}>
        <b className="small">إيه اللي هيحصل في التشغيل الحقيقي</b>
        <span className="small dim">
          التوثيق الحقيقي محتاج مزود خدمة معتمد، وعقد معاه، وسياسة واضحة لمدة الاحتفاظ بالصور وحق الحذف. لحد ما ده يتظبط،
          الشاشة دي بتشتغل على وضع تجريبي من غير أي رفع أو تخزين لصور أو بيانات بطاقات.
        </span>
      </div>
    </div>
  );
}
