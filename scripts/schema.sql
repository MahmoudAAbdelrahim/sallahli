-- صلّحلي — schema. Safe to run more than once.
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  password_hash text not null,
  role text not null check (role in ('customer','workshop')),
  created_at timestamptz not null default now()
);

create table if not exists workshops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  name text not null,
  area text,
  phone text,
  about text,
  created_at timestamptz not null default now()
);
create index if not exists workshops_owner_idx on workshops(owner_id);

create table if not exists technicians (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references workshops(id) on delete cascade,
  name text not null,
  specialty text,
  phone text,
  avatar_url text,
  active boolean not null default true,
  rating numeric(2,1) not null default 4.8,
  jobs_done integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists technicians_workshop_idx on technicians(workshop_id);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_id uuid not null references users(id) on delete cascade,
  workshop_id uuid references workshops(id) on delete set null,
  technician_id uuid references technicians(id) on delete set null,
  device_type text not null,
  brand text,
  model text,
  fault text not null,
  notes text,
  pickup text,
  area text,
  address text,
  status text not null default 'new'
    check (status in ('new','assigned','inspecting','quoted','approved','repairing','ready','delivered','canceled')),
  quote numeric(10,2),
  final_total numeric(10,2),
  warranty_months integer not null default 3,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  delivered_at timestamptz
);
create index if not exists orders_customer_idx on orders(customer_id);
create index if not exists orders_workshop_idx on orders(workshop_id);
create index if not exists orders_status_idx on orders(status);

create table if not exists order_events (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  status text not null,
  note text,
  actor_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_idx on order_events(order_id);

create table if not exists order_photos (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  kind text not null check (kind in ('before','after')),
  url text not null,
  created_at timestamptz not null default now()
);
create index if not exists order_photos_order_idx on order_photos(order_id);

create table if not exists threads (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id) on delete cascade,
  customer_id uuid not null references users(id) on delete cascade,
  workshop_id uuid references workshops(id) on delete set null,
  created_at timestamptz not null default now(),
  last_message_at timestamptz
);

create table if not exists messages (
  id bigserial primary key,
  thread_id uuid not null references threads(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists messages_thread_idx on messages(thread_id, id);

create table if not exists inventory (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references workshops(id) on delete cascade,
  name text not null,
  category text,
  sku text,
  qty integer not null default 0,
  cost numeric(10,2),
  price numeric(10,2),
  image_url text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists inventory_workshop_idx on inventory(workshop_id);

create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null,
  "group" text not null,
  condition text,
  price numeric(10,2) not null,
  area text,
  seller text,
  verified boolean not null default false,
  featured boolean not null default false,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists site_images (
  slot text primary key,
  url text not null,
  alt text,
  group_name text,
  updated_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ip text,
  user_agent text
);
create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists auth_attempts (
  id bigserial primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists auth_attempts_key_idx on auth_attempts(key, created_at);

create table if not exists audit_log (
  id bigserial primary key,
  actor_id uuid references users(id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  created_at timestamptz not null default now()
);

-- ===== marketplace (multi-store mall) =====
alter table users alter column phone drop not null;
alter table users add column if not exists email text;
alter table users add column if not exists google_sub text;
create unique index if not exists users_google_sub_uniq on users(google_sub) where google_sub is not null;

create table if not exists stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete set null,
  name text not null,
  slug text not null unique,
  about text,
  area text,
  phone text,
  logo_url text,
  verified boolean not null default false,
  demo boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists stores_owner_idx on stores(owner_id);

alter table listings add column if not exists store_id uuid references stores(id) on delete set null;
alter table listings add column if not exists category text;
alter table listings add column if not exists specs jsonb not null default '{}'::jsonb;
alter table listings add column if not exists description text;
alter table listings add column if not exists seller_user_id uuid references users(id) on delete set null;
alter table listings add column if not exists status text not null default 'active';
alter table listings add column if not exists stock integer not null default 1;
alter table listings add column if not exists for_sale boolean not null default true;
create index if not exists listings_store_idx on listings(store_id);
create index if not exists listings_category_idx on listings(category);

create table if not exists device_catalog (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  category text not null,
  specs jsonb not null default '{}'::jsonb,
  listed boolean not null default false,
  demo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists purchase_orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  buyer_id uuid not null references users(id) on delete cascade,
  store_id uuid not null references stores(id) on delete cascade,
  listing_id uuid references listings(id) on delete set null,
  title text not null,
  amount numeric(10,2) not null,
  fee_pct numeric(5,2) not null default 15,
  fee numeric(10,2) not null,
  net numeric(10,2) not null,
  method text not null default 'vodafone_cash' check (method in ('vodafone_cash','cash_on_delivery')),
  status text not null default 'paid_demo' check (status in ('paid_demo','delivered','canceled')),
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists purchases_buyer_idx on purchase_orders(buyer_id);
create index if not exists purchases_store_idx on purchase_orders(store_id);

create table if not exists wallets (
  store_id uuid primary key references stores(id) on delete cascade,
  balance numeric(10,2) not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists wallet_entries (
  id bigserial primary key,
  store_id uuid not null references stores(id) on delete cascade,
  purchase_id uuid references purchase_orders(id) on delete set null,
  kind text not null check (kind in ('sale','withdrawal','ad_subscription','refund')),
  gross numeric(10,2) not null default 0,
  fee_pct numeric(5,2) not null default 0,
  fee numeric(10,2) not null default 0,
  net numeric(10,2) not null default 0,
  note text,
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists wallet_entries_store_idx on wallet_entries(store_id, id desc);

create table if not exists withdrawals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  amount numeric(10,2) not null,
  method text not null default 'cash_courier' check (method in ('cash_courier','vodafone_cash')),
  status text not null default 'code_sent' check (status in ('code_sent','completed','canceled')),
  code text,
  simulated boolean not null default true,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists withdrawals_store_idx on withdrawals(store_id, created_at desc);

create table if not exists ad_plans (
  id text primary key,
  name text not null,
  price numeric(10,2) not null,
  days integer not null,
  blurb text
);

create table if not exists ad_subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  plan_id text not null references ad_plans(id),
  status text not null default 'active' check (status in ('active','canceled','expired')),
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  simulated boolean not null default true
);
create index if not exists ad_subs_store_idx on ad_subscriptions(store_id);

create table if not exists verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  method text not null check (method in ('face','id_selfie')),
  status text not null default 'approved_demo' check (status in ('pending','approved_demo','rejected')),
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists verifications_user_idx on verifications(user_id);

create table if not exists store_reviews (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  purchase_id uuid references purchase_orders(id) on delete set null,
  customer_id uuid references users(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  body text,
  created_at timestamptz not null default now()
);
create index if not exists store_reviews_store_idx on store_reviews(store_id);

-- ===== listing chat: buyer ↔ seller, separate from the repair-order chat =====
create table if not exists listing_threads (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  buyer_id uuid not null references users(id) on delete cascade,
  seller_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_at timestamptz,
  unique (listing_id, buyer_id)
);
create index if not exists listing_threads_buyer_idx on listing_threads(buyer_id);
create index if not exists listing_threads_seller_idx on listing_threads(seller_id);

create table if not exists listing_messages (
  id bigserial primary key,
  thread_id uuid not null references listing_threads(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists listing_messages_thread_idx on listing_messages(thread_id, id);

-- ===== platform admin =====
alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check (role in ('customer','workshop','admin'));
alter table users add column if not exists suspended boolean not null default false;
alter table stores add column if not exists suspended boolean not null default false;

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references users(id) on delete cascade,
  target_type text not null check (target_type in ('listing','store')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references users(id) on delete set null
);
create index if not exists reports_status_idx on reports(status, created_at desc);

create table if not exists platform_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references users(id) on delete set null
);
insert into platform_settings (key, value) values ('market_open','1'), ('store_signup_open','1')
  on conflict (key) do nothing;

alter table users add column if not exists demo boolean not null default false;

-- Working hours belong to each store, written by its owner. No platform-level hours.
alter table stores add column if not exists hours text;

-- preferred pickup window picked on the repair wizard (free text, demo only)
alter table orders add column if not exists pickup_slot text;

-- ===== support desk and order ratings (demo features, all rows flagged simulated) =====
create table if not exists support_tickets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  topic text not null,
  body text not null,
  status text not null default 'open' check (status in ('open','answered','closed')),
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists support_tickets_user_idx on support_tickets(user_id, created_at desc);

create table if not exists order_ratings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  courier_stars integer not null check (courier_stars between 1 and 5),
  merchant_stars integer check (merchant_stars between 1 and 5),
  tags text[] not null default '{}',
  body text,
  simulated boolean not null default true,
  created_at timestamptz not null default now(),
  unique (order_id, user_id)
);

-- ===== favourites (saved products), price snapshot kept at save time =====
create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  price_at_add numeric(10,2) not null,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);
create index if not exists favorites_user_idx on favorites(user_id, created_at desc);
