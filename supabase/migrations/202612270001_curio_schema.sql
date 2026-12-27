-- Curio schema. Safe to apply once in the Supabase SQL editor or with the Supabase CLI.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,24}$'),
  elo integer not null default 1000,
  streak integer not null default 0,
  last_played_date date,
  total_correct integer not null default 0,
  avg_solve_seconds numeric,
  open_to_interviews boolean not null default false,
  role_or_college text,
  target_track text,
  linkedin_url text,
  contact_email text,
  created_at timestamptz not null default now()
);

create table if not exists public.sprint_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  sprint_date date not null default current_date,
  score integer not null default 0,
  total_time_seconds numeric not null default 0,
  elo_change integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.submitted_puzzles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  creator_handle text not null,
  category text not null,
  question text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  shortcut_explanation text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists profiles_elo_desc_idx on public.profiles (elo desc);
create index if not exists sprint_attempts_user_date_idx on public.sprint_attempts (user_id, sprint_date);

alter table public.profiles enable row level security;
alter table public.sprint_attempts enable row level security;
alter table public.submitted_puzzles enable row level security;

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

drop policy if exists "Users insert their sprint attempts" on public.sprint_attempts;
create policy "Users insert their sprint attempts"
  on public.sprint_attempts for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users read their sprint attempts" on public.sprint_attempts;
create policy "Users read their sprint attempts"
  on public.sprint_attempts for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Guests and users submit puzzles" on public.submitted_puzzles;
create policy "Guests and users submit puzzles"
  on public.submitted_puzzles for insert to anon, authenticated
  with check (user_id is null or auth.uid() = user_id);

-- This view is the only public leaderboard surface. It contains no email or profile URL fields.
drop view if exists public.leaderboard;
create view public.leaderboard as
  select username, elo, streak, open_to_interviews, target_track
  from public.profiles;

revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.sprint_attempts to authenticated;
grant insert on public.submitted_puzzles to anon, authenticated;
grant select on public.leaderboard to anon, authenticated;
