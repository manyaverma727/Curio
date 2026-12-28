create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  open_to_opportunities boolean not null default false,
  elo integer not null default 1000,
  streak integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists full_name text not null default '',
  add column if not exists open_to_opportunities boolean not null default false;

alter table public.profiles enable row level security;

drop policy if exists "Users insert their profile" on public.profiles;
create policy "Users insert their profile"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users update their profile" on public.profiles;
create policy "Users update their profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users read their profile" on public.profiles;
create policy "Users read their profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

grant select, insert, update on public.profiles to authenticated;
