-- The Toy Pitshop: secure administrator authorization.
-- Apply in the Supabase SQL Editor. Do not expose service_role credentials in the browser.
-- After applying, add the intended admin user's Auth UUID to public.admin_users.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
      and au.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Admins may inspect the complete catalogue, including inactive records.
drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
  on public.products for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can read all categories" on public.categories;
create policy "Admins can read all categories"
  on public.categories for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can read all brands" on public.brands;
create policy "Admins can read all brands"
  on public.brands for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can read newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins can read newsletter subscribers"
  on public.newsletter_subscribers for select to authenticated
  using ((select public.is_admin()));

grant select on public.admin_users, public.products, public.categories, public.brands,
  public.newsletter_subscribers to authenticated;

notify pgrst, 'reload schema';

-- Bootstrap the first admin only after the intended person has registered:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'YOUR-ADMIN-EMAIL';
-- Replace the email with the exact verified account email, then run this statement manually.
-- Do not create a public signup path for admin_users.
