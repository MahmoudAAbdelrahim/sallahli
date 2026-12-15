import { NextResponse, type NextRequest } from 'next/server';
import { adminLog } from '@/lib/admin';
import { apiUser } from '@/lib/auth';
import { one, q } from '@/lib/db';

/**
 * Platform-admin operations. Authorization is server-side only: the session must
 * belong to an account with role = 'admin'. Store owners and customers never reach it.
 */
export async function POST(req: NextRequest) {
  const admin = await apiUser('admin');
  if (!admin) return NextResponse.json({ error: 'الصفحة دي لإدارة المنصة بس' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
  }

  const op = String(body.op ?? '');
  const id = String(body.id ?? '');
  const flag = body.value === true || body.value === '1' || body.value === 1;
  const isId = /^[0-9a-f-]{36}$/i.test(id);

  if (op === 'user.suspend') {
    if (!isId) return NextResponse.json({ error: 'حساب غير معروف' }, { status: 400 });
    if (id === admin.id) return NextResponse.json({ error: 'مش هتوقف حسابك انت' }, { status: 400 });
    // Server-side demo scope: a shared preview admin can never touch a real account.
    const row = await one<{ id: string; role: string }>(
      'update users set suspended = $2 where id = $1 and demo = true and role <> $3 returning id, role',
      [id, flag, 'admin'],
    );
    if (!row) return NextResponse.json({ error: 'الحساب مش موجود أو مش من حسابات العرض' }, { status: 404 });
    // Suspending kills the live sessions right away.
    if (flag) await q('delete from sessions where user_id = $1', [id]);
    await adminLog(admin.id, flag ? 'user.suspend' : 'user.restore', 'users', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'store.suspend') {
    if (!isId) return NextResponse.json({ error: 'متجر غير معروف' }, { status: 400 });
    const row = await one<{ id: string }>(
      'update stores set suspended = $2 where id = $1 and demo = true returning id',
      [id, flag],
    );
    if (!row) return NextResponse.json({ error: 'المتجر مش موجود' }, { status: 404 });
    // A suspended store disappears from the mall: its listings are pulled too.
    if (flag) {
      await q("update listings set status = 'suspended' where store_id = $1 and status = 'active'", [id]);
    } else {
      await q("update listings set status = 'active' where store_id = $1 and status = 'suspended'", [id]);
    }
    await adminLog(admin.id, flag ? 'store.suspend' : 'store.restore', 'stores', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'store.verify') {
    if (!isId) return NextResponse.json({ error: 'متجر غير معروف' }, { status: 400 });
    const row = await one<{ id: string }>(
      'update stores set verified = $2 where id = $1 and demo = true returning id',
      [id, flag],
    );
    if (!row) return NextResponse.json({ error: 'المتجر مش موجود' }, { status: 404 });
    await adminLog(admin.id, flag ? 'store.verify' : 'store.unverify', 'stores', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'listing.status') {
    if (!isId) return NextResponse.json({ error: 'إعلان غير معروف' }, { status: 400 });
    const status = String(body.status ?? '');
    if (!['active', 'rejected', 'suspended', 'pending'].includes(status)) {
      return NextResponse.json({ error: 'حالة غير معروفة' }, { status: 400 });
    }
    const row = await one<{ id: string }>(
      `update listings set status = $2
        where id = $1
          and coalesce((select s.demo from stores s where s.id = listings.store_id), true)
          and coalesce((select u.demo from users u where u.id = listings.seller_user_id), true)
        returning id`,
      [id, status],
    );
    if (!row) return NextResponse.json({ error: 'الإعلان مش موجود' }, { status: 404 });
    await adminLog(admin.id, `listing.${status}`, 'listings', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'listing.feature') {
    if (!isId) return NextResponse.json({ error: 'إعلان غير معروف' }, { status: 400 });
    const row = await one<{ id: string }>(
      `update listings set featured = $2
        where id = $1
          and coalesce((select s.demo from stores s where s.id = listings.store_id), true)
          and coalesce((select u.demo from users u where u.id = listings.seller_user_id), true)
        returning id`,
      [id, flag],
    );
    if (!row) return NextResponse.json({ error: 'الإعلان مش موجود' }, { status: 404 });
    await adminLog(admin.id, flag ? 'listing.feature' : 'listing.unfeature', 'listings', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'report.status') {
    if (!isId) return NextResponse.json({ error: 'بلاغ غير معروف' }, { status: 400 });
    const status = String(body.status ?? '');
    if (!['open', 'resolved', 'dismissed'].includes(status)) {
      return NextResponse.json({ error: 'حالة غير معروفة' }, { status: 400 });
    }
    const row = await one<{ id: string }>(
      `update reports set status = $2, resolved_at = now(), resolved_by = $3
        where id = $1
          and coalesce((select s.demo from stores s where s.id = reports.target_id and reports.target_type = 'store'), true)
          and coalesce((select s.demo from stores s where s.id = (select l.store_id from listings l where l.id = reports.target_id) and reports.target_type = 'listing'), true)
        returning id`,
      [id, status, admin.id],
    );
    if (!row) return NextResponse.json({ error: 'البلاغ مش موجود' }, { status: 404 });
    await adminLog(admin.id, `report.${status}`, 'reports', id);
    return NextResponse.json({ ok: true });
  }

  if (op === 'setting.set') {
    const key = String(body.key ?? '');
    if (!['market_open', 'store_signup_open'].includes(key)) {
      return NextResponse.json({ error: 'إعداد غير معروف' }, { status: 400 });
    }
    await q(
      `insert into platform_settings (key, value, updated_at, updated_by) values ($1,$2,now(),$3)
       on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by`,
      [key, flag ? '1' : '0', admin.id],
    );
    await adminLog(admin.id, flag ? `${key}.on` : `${key}.off`, 'platform_settings', key);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
}
