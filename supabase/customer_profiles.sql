-- The Toy Pitshop: customer profiles
-- Run this script in the SQL Editor of the dedicated Toy Pitshop Supabase project.
-- Authentication credentials remain in Supabase Auth; this table stores profile data only.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- No anonymous access and no client-side profile creation/deletion.
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, phone, avatar_url) on table public.profiles to authenticated;

drop policy if exists "Customers can read their own profile" on public.profiles;
create policy "Customers can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Customers can update their own profile" on public.profiles;
create policy "Customers can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Keep updated_at server-managed.
create or replace function private.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.set_profile_updated_at() from public, anon, authenticated;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function private.set_profile_updated_at();

-- Create a profile automatically whenever Supabase Auth creates a user.
-- Google commonly supplies name/picture; email signup supplies full_name/phone.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, avatar_url)
  values (
    new.id,
    nullif(pg_catalog.btrim(pg_catalog.coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    )), ''),
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'phone'), ''),
    nullif(pg_catalog.btrim(pg_catalog.coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    )), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row
  execute function private.handle_new_auth_user();

-- Backfill profiles for any Auth users that already exist.
insert into public.profiles (id, full_name, phone, avatar_url)
select
  u.id,
  nullif(pg_catalog.btrim(pg_catalog.coalesce(
    u.raw_user_meta_data ->> 'full_name',
    u.raw_user_meta_data ->> 'name'
  )), ''),
  nullif(pg_catalog.btrim(u.raw_user_meta_data ->> 'phone'), ''),
  nullif(pg_catalog.btrim(pg_catalog.coalesce(
    u.raw_user_meta_data ->> 'avatar_url',
    u.raw_user_meta_data ->> 'picture'
  )), '')
from auth.users as u
on conflict (id) do nothing;

notify pgrst, 'reload schema';
