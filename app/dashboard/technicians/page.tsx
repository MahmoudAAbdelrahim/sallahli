import TechnicianManager, { type Tech } from '@/components/TechnicianManager';
import { requireUser } from '@/lib/auth';
import { q } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'الفنيين — الورشة' };

export default async function TechniciansAdminPage() {
  const user = await requireUser('workshop');
  const techs = await q<Tech>(
    'select id, name, specialty, phone, active, rating, jobs_done from technicians where workshop_id = $1 order by created_at',
    [user.workshop_id],
  );
  return (
    <>
      <div className="dash-head">
        <span className="eyebrow">الإدارة</span>
        <h1 className="h2">الفنيين</h1>
        <p className="small dim">ضيف فنيين المحل، وحدد مين متاح يستلم طلبات.</p>
      </div>
      <TechnicianManager techs={techs} />
    </>
  );
}
