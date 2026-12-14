import { STATUS_LABEL, STATUS_TONE, type OrderStatus } from '@/lib/domain';

const toneClass: Record<string, string> = {
  muted: 'badge badge--muted',
  info: 'badge badge--info',
  warn: 'badge badge--warn',
  ok: 'badge badge--ok',
  danger: 'badge badge--danger',
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={toneClass[STATUS_TONE[status]] ?? 'badge'}>
      <i className="dot" />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
