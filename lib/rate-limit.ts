import { one } from './db';

/**
 * Fixed-window limiter backed by Postgres so it holds across serverless instances.
 * Returns {ok, retryAfterSeconds}.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; remaining: number; retryAfterSeconds: number }> {
  const row = await one<{ count: string }>(
    `select count(*)::text as count from auth_attempts
      where key = $1 and created_at > now() - ($2 || ' seconds')::interval`,
    [key, String(windowSeconds)],
  );
  const used = Number(row?.count ?? 0);
  if (used >= limit) return { ok: false, remaining: 0, retryAfterSeconds: windowSeconds };
  await one('insert into auth_attempts (key) values ($1) returning id', [key]);
  return { ok: true, remaining: limit - used - 1, retryAfterSeconds: 0 };
}

export async function clearAttempts(key: string) {
  await one('delete from auth_attempts where key = $1 returning id', [key]);
}

/** Housekeeping: drop attempts older than a day. Cheap, called occasionally. */
export async function pruneAttempts() {
  await one("delete from auth_attempts where created_at < now() - interval '1 day' returning id");
}
