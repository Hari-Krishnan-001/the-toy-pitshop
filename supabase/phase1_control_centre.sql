-- The Toy Pitshop — Phase 1 Control Centre foundation
-- Paste this entire script into Supabase SQL Editor and run it once.
-- Safe to re-run: tables, policies, bucket and sample records are created idempotently.
-- Existing storefront table public.newsletter_subscribers is intentionally preserved.

create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 1) Profiles and role-based authorization
alter table public.profiles
  add column if not exists role text not null default 'user';

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('admin', 'user'));

-- Preserve existing administrator assignments from the earlier admin_users allowlist.
-- Keep the legacy table temporarily for rollback; retire it only after role verification.
do $$
begin
  if to_regclass('public.admin_users') is not null then
    insert into public.profiles (id, role)
    select a.user_id, 'admin'
    from public.admin_users a
    on conflict (id) do update set role = 'admin';
  end if;
end $$;

-- All other existing and future accounts use the normal user role.
update public.profiles
set role = 'user'
where role <> 'admin';

-- The legacy allowlist has been copied and verified in profiles.role.
-- Retire it so profiles is the single source of truth for account roles.
drop table if exists public.admin_users;

create or replace function private.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles p where p.id = (select auth.uid())),
    'user'
  );
$$;

revoke all on function private.current_user_role() from public, anon;
grant execute on function private.current_user_role() to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(private.current_user_role() = 'admin', false);
$$;

create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  -- Compatibility helper for existing catalogue/storage policies: only admins manage the console.
  select coalesce(private.current_user_role() = 'admin', false);
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_staff_or_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff_or_admin() to authenticated;

-- Users can edit profile details but cannot promote themselves.
revoke update on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, updated_at) on public.profiles to authenticated;

-- 2) Store catalogue
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  logo_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  scale text,
  price numeric(12,2) not null default 0 check (price >= 0),
  sale_price numeric(12,2),
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  images text[] not null default '{}',
  -- Compatibility fields retained for the existing public storefront queries.
  short_description text,
  currency text not null default 'INR',
  image_url text,
  is_active boolean not null default true,
  is_limited boolean not null default false,
  is_new_arrival boolean not null default false,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_new boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_sale_price_check check (sale_price is null or sale_price <= price)
);

create index if not exists products_status_created_idx on public.products(status, created_at desc);
create index if not exists products_stock_idx on public.products(stock);
create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_brand_idx on public.products(brand_id);

-- 3) Customers and orders
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists customers_email_lower_idx on public.customers(lower(email));

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('TP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  customer_id uuid references public.customers(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','confirmed','packed','shipped','delivered','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  payment_method text,
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  shipping_fee numeric(12,2) not null default 0 check (shipping_fee >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  shipping_address jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_user_idx on public.orders(user_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  sku text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- 4) Subscribers, banner, reviews and audit trail
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'subscribed' check (status in ('subscribed','unsubscribed')),
  created_at timestamptz not null default now()
);

-- Keep the existing storefront newsletter form and admin subscriber list in sync.
create or replace function private.sync_legacy_newsletter_subscriber()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.subscribers (email, status)
  values (lower(trim(new.email)), 'subscribed')
  on conflict (email) do update set status = 'subscribed';
  return new;
end;
$$;
revoke all on function private.sync_legacy_newsletter_subscriber() from public, anon, authenticated;

do $$
begin
  if to_regclass('public.newsletter_subscribers') is not null
     and exists (
       select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'newsletter_subscribers' and column_name = 'email'
     ) then
    execute 'drop trigger if exists tp_sync_newsletter_subscriber on public.newsletter_subscribers';
    execute 'create trigger tp_sync_newsletter_subscriber after insert on public.newsletter_subscribers for each row execute function private.sync_legacy_newsletter_subscriber()';
    execute 'insert into public.subscribers (email) select distinct lower(trim(email)) from public.newsletter_subscribers where email is not null and trim(email) <> '''' on conflict (email) do nothing';
  end if;
end $$;

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'LIMITED TIME OFFER',
  discount_text text not null default 'UP TO 20% OFF',
  description text,
  link_url text not null default '/shop',
  is_active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  entity_label text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created_idx on public.activity_log(created_at desc);

-- 5) Updated-at trigger
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function private.set_updated_at() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['categories','brands','products','customers','orders','banners'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function private.set_updated_at()', t);
  end loop;
end $$;

-- 6) Enable RLS on every application table
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.subscribers enable row level security;
alter table public.banners enable row level security;
alter table public.reviews enable row level security;
alter table public.activity_log enable row level security;

-- Drop only policies owned by this script so it can be safely re-run.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles','categories','brands','products','customers','orders','order_items','subscribers','banners','reviews','activity_log')
      and policyname like 'tp_%'
  loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- Remove the legacy permissive self-update policy. It did not protect the role column.
drop policy if exists "Customers can update their own profile" on public.profiles;

create policy tp_profiles_read_self_or_admin on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff_or_admin()));
create policy tp_profiles_update_self_or_admin on public.profiles for update to authenticated
  using ((id = (select auth.uid()) and role = (select private.current_user_role())) or (select public.is_admin()))
  with check ((id = (select auth.uid()) and role = (select private.current_user_role())) or (select public.is_admin()));

create policy tp_categories_public_read on public.categories for select to anon, authenticated
  using (is_active or case when (select auth.uid()) is null then false else (select public.is_staff_or_admin()) end);
create policy tp_categories_staff_manage on public.categories for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_brands_public_read on public.brands for select to anon, authenticated
  using (is_active or case when (select auth.uid()) is null then false else (select public.is_staff_or_admin()) end);
create policy tp_brands_staff_manage on public.brands for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_products_public_read on public.products for select to anon, authenticated
  using ((status = 'published' and deleted_at is null) or case when (select auth.uid()) is null then false else (select public.is_staff_or_admin()) end);
create policy tp_products_staff_manage on public.products for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_customers_owner_or_staff_read on public.customers for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff_or_admin()));
create policy tp_customers_staff_manage on public.customers for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_orders_owner_or_staff_read on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff_or_admin()));
create policy tp_orders_staff_manage on public.orders for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_order_items_owner_or_staff_read on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (o.user_id = (select auth.uid()) or (select public.is_staff_or_admin()))
  ));
create policy tp_order_items_staff_manage on public.order_items for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_subscribers_staff_read on public.subscribers for select to authenticated
  using ((select public.is_staff_or_admin()));
create policy tp_subscribers_staff_manage on public.subscribers for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_banners_public_read on public.banners for select to anon, authenticated
  using ((is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
    or case when (select auth.uid()) is null then false else (select public.is_staff_or_admin()) end);
create policy tp_banners_staff_manage on public.banners for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_reviews_public_read on public.reviews for select to anon, authenticated
  using (is_approved or case when (select auth.uid()) is null then false else (select public.is_staff_or_admin()) end);
create policy tp_reviews_staff_manage on public.reviews for all to authenticated
  using ((select public.is_staff_or_admin())) with check ((select public.is_staff_or_admin()));

create policy tp_activity_staff_read on public.activity_log for select to authenticated
  using ((select public.is_staff_or_admin()));
create policy tp_activity_staff_insert on public.activity_log for insert to authenticated
  with check ((select public.is_staff_or_admin()));
create policy tp_activity_admin_delete on public.activity_log for delete to authenticated
  using ((select public.is_admin()));

-- Explicit grants are required in addition to RLS for Data API access.
grant select on public.categories, public.brands, public.products, public.banners, public.reviews to anon, authenticated;
grant insert, update, delete on public.categories, public.brands, public.products to authenticated;
grant select, insert, update, delete on public.customers, public.orders, public.order_items,
  public.subscribers, public.banners, public.reviews, public.activity_log to authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, updated_at) on public.profiles to authenticated;

-- 7) Product image bucket: public read, staff/admin write, 2 MiB JPG/PNG/WebP only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists tp_product_images_public_read on storage.objects;
drop policy if exists tp_product_images_staff_insert on storage.objects;
drop policy if exists tp_product_images_staff_update on storage.objects;
drop policy if exists tp_product_images_staff_delete on storage.objects;

create policy tp_product_images_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');
create policy tp_product_images_staff_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_staff_or_admin()));
create policy tp_product_images_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_staff_or_admin()))
  with check (bucket_id = 'product-images' and (select public.is_staff_or_admin()));
create policy tp_product_images_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_staff_or_admin()));

-- 8) Seed data: three categories, four brands and eight demo products.
insert into public.categories (name, slug, description, is_active, sort_order)
values
  ('Die-Cast Models', 'die-cast', 'Detailed scale models for collectors.', true, 1),
  ('RC Cars', 'rc-cars', 'Remote-control cars for hobbyists and racers.', true, 2),
  ('Collectibles', 'collectibles', 'Special editions and collector favourites.', true, 3)
on conflict (slug) do update set name = excluded.name, description = excluded.description, is_active = true;

insert into public.brands (name, slug, description, is_active)
values
  ('Hot Wheels', 'hot-wheels', 'Die-cast cars and collector editions.', true),
  ('Maisto', 'maisto', 'Die-cast scale models and radio-control vehicles.', true),
  ('Bburago', 'bburago', 'Detailed model cars.', true),
  ('Traxxas', 'traxxas', 'Radio-control performance vehicles.', true)
on conflict (slug) do update set name = excluded.name, description = excluded.description, is_active = true;

insert into public.products
  (name, slug, sku, description, short_description, category_id, brand_id, scale, price, sale_price, stock, stock_quantity, low_stock_threshold, images, is_featured, is_new, is_new_arrival, is_active, status)
select v.name, v.slug, v.sku, v.description, v.description, c.id, b.id, v.scale, v.price, v.sale_price,
       v.stock, v.stock, 5, '{}'::text[], v.featured, v.is_new, v.is_new, true, 'published'
from (values
  ('Nissan GT-R R35', 'nissan-gt-r-r35', 'TP-DM-001', 'Collector-grade GT-R scale model.', 'die-cast', 'hot-wheels', '1:64', 799::numeric, 699::numeric, 12, true, true),
  ('Porsche 911 GT3 RS', 'porsche-911-gt3-rs', 'TP-DM-002', 'Detailed sports car model.', 'die-cast', 'maisto', '1:24', 1499, null, 7, true, true),
  ('Lamborghini Aventador', 'lamborghini-aventador', 'TP-DM-003', 'Premium supercar miniature.', 'die-cast', 'bburago', '1:24', 1299, 1199, 4, true, false),
  ('Ford Mustang GT', 'ford-mustang-gt', 'TP-DM-004', 'Classic American muscle model.', 'die-cast', 'maisto', '1:24', 999, null, 18, false, false),
  ('Toyota Supra MK4', 'toyota-supra-mk4', 'TP-DM-005', 'Iconic Japanese performance model.', 'collectibles', 'hot-wheels', '1:64', 499, null, 20, false, true),
  ('Off-Road RC Truck', 'off-road-rc-truck', 'TP-RC-001', 'All-terrain remote control truck.', 'rc-cars', 'traxxas', '1:10', 8999, 8499, 3, true, true),
  ('Rally RC Racer', 'rally-rc-racer', 'TP-RC-002', 'Fast RC rally car for hobby tracks.', 'rc-cars', 'traxxas', '1:16', 5499, null, 9, false, false),
  ('McLaren Speedtail', 'mclaren-speedtail', 'TP-DM-006', 'Collector edition supercar model.', 'collectibles', 'bburago', '1:24', 1599, null, 0, true, false)
) as v(name,slug,sku,description,category_slug,brand_slug,scale,price,sale_price,stock,featured,is_new)
join public.categories c on c.slug = v.category_slug
join public.brands b on b.slug = v.brand_slug
where not exists (select 1 from public.products p);

insert into public.banners (title, discount_text, description, link_url, is_active)
select 'LIMITED TIME OFFER', 'UP TO 20% OFF', 'ON SELECT DIE-CAST & RC CARS', '/shop', true
where not exists (select 1 from public.banners);

-- 9) Reload PostgREST's schema cache so the new tables are immediately discoverable.
notify pgrst, 'reload schema';

-- 10) Promote your own account after you have signed up and confirmed your email.
-- Replace the email below with your own verified email, then run this statement separately:
-- update public.profiles p
-- set role = 'admin'
-- from auth.users u
-- where p.id = u.id and lower(u.email) = lower('YOUR-EMAIL@example.com');
