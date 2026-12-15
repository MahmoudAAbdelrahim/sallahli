export type FieldError = { field: string; message: string };

const AR = {
  required: 'الحقل مطلوب',
  phone: 'رقم موبايل مصري من 11 رقم يبدأ بـ 01',
  password: 'كلمة السر 8 حروف على الأقل',
  name: 'الاسم قصير جدًا',
  long: 'النص طويل جدًا',
};

export function cleanPhone(input: unknown): string | null {
  const raw = String(input ?? '').replace(/[\s-]/g, '');
  const normalized = raw.startsWith('+20') ? `0${raw.slice(3)}` : raw;
  return /^01[0125][0-9]{8}$/.test(normalized) ? normalized : null;
}

export function text(input: unknown, min = 1, max = 4000): string | null {
  const value = String(input ?? '').trim();
  if (value.length < min || value.length > max) return null;
  return value;
}

export function int(input: unknown, min = 0, max = 10_000_000): number | null {
  const n = Number(input);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export function money(input: unknown, min = 0, max = 1_000_000): number | null {
  const n = Number(input);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return Math.round(n * 100) / 100;
}

export function oneOf<T extends string>(input: unknown, allowed: readonly T[]): T | null {
  const value = String(input ?? '');
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

/** Only same-site paths are accepted as a post-login destination. */
export function safeNext(input: unknown): string | null {
  const value = String(input ?? '');
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/api')) return null;
  return value.slice(0, 300);
}

export function errors(list: (FieldError | null)[]): FieldError[] {
  return list.filter((e): e is FieldError => e !== null);
}

export const messages = AR;
