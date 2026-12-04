-- The Toy Pitshop catalogue bootstrap schema.
-- Review and run this in the Supabase SQL Editor. This file does not seed demo products.
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  sku text unique,
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'INR',
  image_url text,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default false,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_homepage_featured_idx
  on public.products (created_at desc) where is_active and is_featured;
create index if not exists products_homepage_arrivals_idx
  on public.products (created_at desc) where is_active and is_new_arrival;
create index if not exists categories_active_order_idx
  on public.categories (display_order) where is_active;
create index if not exists brands_active_name_idx
  on public.brands (name) where is_active;

alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;

drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select to anon, authenticated
  using (is_active);

drop policy if exists "Public can read active brands" on public.brands;
create policy "Public can read active brands"
  on public.brands for select to anon, authenticated
  using (is_active);

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select to anon, authenticated
  using (is_active);

grant select on public.categories, public.brands, public.products to anon, authenticated;

-- No public INSERT/UPDATE/DELETE policies are created.
-- Product administration must be added later with explicit staff authorization.
