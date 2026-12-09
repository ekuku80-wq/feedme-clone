-- Profiles tied 1:1 to auth.users (Supabase user-management pattern).
create table public.profiles (
  id uuid not null primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Owner-only access. No anon access; inserts come from the trigger only.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Only the display name is user-editable.
grant update (display_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Users can view their own profile"
on public.profiles for select
to authenticated
using ( (select auth.uid()) = id );

create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using ( (select auth.uid()) = id )
with check ( (select auth.uid()) = id );

-- Create a profile when a user signs up. Email is copied once.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, created_at, updated_at)
  values (new.id, new.email, now(), now());
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- The database moves updated_at forward; created_at stays fixed.
create function public.handle_profile_updated()
returns trigger
language plpgsql
security invoker set search_path = ''
as $$
begin
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.handle_profile_updated() from public, anon, authenticated;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_profile_updated();

-- Backfill profiles for users that existed before this migration.
insert into public.profiles (id, email, created_at, updated_at)
select u.id, u.email, now(), now()
from auth.users u
on conflict (id) do nothing;
