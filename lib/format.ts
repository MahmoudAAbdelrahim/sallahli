const moneyFmt = new Intl.NumberFormat('ar-EG-u-nu-latn', {
  style: 'decimal',
  maximumFractionDigits: 0,
});

export function egp(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${moneyFmt.format(n)} ج.م`;
}

export function num(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  return moneyFmt.format(Number(value));
}

export function when(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  }).format(d);
}

export function day(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Cairo',
  }).format(d);
}

export function clock(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  }).format(d);
}
