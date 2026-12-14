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
