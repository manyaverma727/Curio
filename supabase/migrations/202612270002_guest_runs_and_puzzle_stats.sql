create table if not exists public.guest_sprint_results (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  run_id text not null,
  sprint_id text not null,
  sprint_date date not null,
  score integer not null check (score >= 0),
  total_time_seconds numeric not null check (total_time_seconds >= 0 and total_time_seconds <= 90),
  streak integer not null check (streak >= 0),
  results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, run_id)
);

alter table public.guest_sprint_results enable row level security;

drop policy if exists "Users insert their guest sprint results" on public.guest_sprint_results;
create policy "Users insert their guest sprint results"
  on public.guest_sprint_results for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users read their guest sprint results" on public.guest_sprint_results;
create policy "Users read their guest sprint results"
  on public.guest_sprint_results for select to authenticated
  using (auth.uid() = user_id);

grant select, insert on public.guest_sprint_results to authenticated;

create table if not exists public.puzzle_answer_stats (
  id bigint generated always as identity primary key,
  puzzle_id text not null,
  is_correct boolean not null,
  solve_seconds numeric not null check (solve_seconds >= 0 and solve_seconds <= 30),
  created_at timestamptz not null default now()
);

create index if not exists puzzle_answer_stats_puzzle_id_idx
  on public.puzzle_answer_stats (puzzle_id, created_at desc);

alter table public.puzzle_answer_stats enable row level security;

drop policy if exists "Anyone can read puzzle answer stats" on public.puzzle_answer_stats;
create policy "Anyone can read puzzle answer stats"
  on public.puzzle_answer_stats for select to anon, authenticated
  using (true);

drop policy if exists "Anyone can submit puzzle answer stats" on public.puzzle_answer_stats;
create policy "Anyone can submit puzzle answer stats"
  on public.puzzle_answer_stats for insert to anon, authenticated
  with check (solve_seconds >= 0 and solve_seconds <= 30);

grant select, insert on public.puzzle_answer_stats to anon, authenticated;
grant usage, select on sequence public.puzzle_answer_stats_id_seq to anon, authenticated;
grant usage, select on sequence public.guest_sprint_results_id_seq to authenticated;
