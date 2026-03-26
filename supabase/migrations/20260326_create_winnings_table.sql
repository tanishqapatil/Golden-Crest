create extension if not exists pgcrypto;

create table if not exists public.winnings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  payment_status text not null check (payment_status in ('pending', 'paid')),
  won_on date not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists winnings_user_id_won_on_idx
  on public.winnings (user_id, won_on desc, created_at desc);

alter table public.winnings enable row level security;

create policy "Users can view their own winnings"
  on public.winnings
  for select
  to authenticated
  using (auth.uid() = user_id);
