import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { one, q } from './db';

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const KEYLEN = 64;
const SESSION_COOKIE = 'slh_session';
const SESSION_DAYS = 30;

export type Role = 'customer' | 'workshop' | 'admin';

export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  role: Role;
  workshop_id: string | null;
  workshop_name: string | null;
};

/** scrypt password hash, stored as scrypt$<saltHex>$<hashHex>. No plaintext ever stored. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEYLEN);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function tokenHash(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string, meta: { ip?: string; ua?: string }) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await q(
    `insert into sessions (token_hash, user_id, expires_at, ip, user_agent)
     values ($1, $2, $3, $4, $5)`,
    [tokenHash(token), userId, expires, meta.ip ?? null, meta.ua?.slice(0, 300) ?? null],
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await q('delete from sessions where token_hash = $1', [tokenHash(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Reads the session cookie, validates it server-side against the sessions table. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await one<{
    id: string;
    name: string;
    phone: string;
    role: Role;
    workshop_id: string | null;
    workshop_name: string | null;
  }>(
    `select u.id, u.name, u.phone, u.role,
            w.id as workshop_id, w.name as workshop_name
       from sessions s
       join users u on u.id = s.user_id
       left join workshops w on w.owner_id = u.id
      where s.token_hash = $1 and s.expires_at > now() and u.suspended = false
      limit 1`,
    [tokenHash(token)],
  );
  return row;
}

/** Server-side gate. Every protected page and route handler calls this. */
export async function requireUser(role?: Role): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (role && user.role !== role) redirect('/dashboard');
  return user;
}

/** For route handlers: returns null instead of redirecting. */
export async function apiUser(role?: Role): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (!user) return null;
  if (role && user.role !== role) return null;
  return user;
}

export function homeFor(role: Role): string {
  if (role === 'admin') return '/admin';
  return role === 'workshop' ? '/dashboard/workshop' : '/dashboard';
}
