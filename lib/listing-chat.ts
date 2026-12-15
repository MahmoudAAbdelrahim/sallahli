import { one } from './db';
import type { SessionUser } from './auth';

/**
 * The seller of a listing is whoever owns the store that listed it, or the
 * customer who posted it from /sell. A listing with neither has no one to talk to.
 */
export async function listingSeller(listingId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) return null;
  return one<{ seller_id: string | null; title: string; status: string; store_suspended: boolean | null }>(
    `select coalesce(s.owner_id, l.seller_user_id) as seller_id, l.title, l.status,
            s.suspended as store_suspended
       from listings l left join stores s on s.id = l.store_id
      where l.id = $1
      limit 1`,
    [listingId],
  );
}

export type ListingThread = {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  listing_title: string;
  price: string;
  image_url: string | null;
  status: string;
  buyer_name: string;
  seller_name: string;
};

/** Loads a listing chat only for its buyer or its seller. */
export async function loadListingThread(user: SessionUser, id: string): Promise<ListingThread | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return one<ListingThread>(
    `select t.id, t.listing_id, t.buyer_id, t.seller_id,
            l.title as listing_title, l.price, l.image_url, l.status,
            b.name as buyer_name, s.name as seller_name
       from listing_threads t
       join listings l on l.id = t.listing_id
       join users b on b.id = t.buyer_id
       join users s on s.id = t.seller_id
      where t.id = $1 and (t.buyer_id = $2 or t.seller_id = $2)
      limit 1`,
    [id, user.id],
  );
}
