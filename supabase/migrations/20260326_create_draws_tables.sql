create extension if not exists pgcrypto;

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  month integer not null check (month between 1 and 12),
  year integer not null check (year >= 2024),
  status text not null check (status in ('draft', 'published')),
  winning_numbers integer[] not null default '{}',
  jackpot_rollover integer not null default 0 check (jackpot_rollover >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (month, year)
);

create table if not exists public.draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  match_count integer not null check (match_count in (3, 4, 5)),
  prize_amount numeric(10, 2) not null check (prize_amount >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (draw_id, user_id)
);

create index if not exists draws_status_year_month_idx
  on public.draws (status, year desc, month desc);

create index if not exists draw_entries_user_id_idx
  on public.draw_entries (user_id, created_at desc);

alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;

create policy "Authenticated users can view draws"
  on public.draws
  for select
  to authenticated
  using (true);

create policy "Users can view their own draw entries"
  on public.draw_entries
  for select
  to authenticated
  using (auth.uid() = user_id);
