import { one } from './db';

export type Setting = 'market_open' | 'store_signup_open';

/** Reads a platform switch. Missing rows mean "on" so a fresh database behaves normally. */
export async function setting(key: Setting): Promise<string> {
  const row = await one<{ value: string }>('select value from platform_settings where key = $1 limit 1', [key]);
  return row?.value ?? '1';
}

export async function marketOpen(): Promise<boolean> {
  return (await setting('market_open')) === '1';
}

export async function storeSignupOpen(): Promise<boolean> {
  return (await setting('store_signup_open')) === '1';
}

/** Every platform-admin action is written to the audit trail. */
export async function adminLog(actorId: string, action: string, entity: string, entityId: string, note?: string) {
  const { q } = await import('./db');
  await q('insert into audit_log (actor_id, action, entity, entity_id) values ($1,$2,$3,$4)', [
    actorId,
    note ? `${action}: ${note}`.slice(0, 300) : action,
    entity,
    entityId,
  ]);
}

export const ADMIN_NOTE =
  'لوحة إدارة المنصة: بتشوف الحسابات والمتاجر والإعلانات والبلاغات، وبتحكم في الإيقاف والموافقة. مش بتقرا الشاتات الخاصة، والقرارات بتيجي من بلاغات المستخدمين.';
