create extension if not exists pgcrypto;

alter table public.draw_entries
  add column if not exists matched_numbers integer[] not null default '{}';

create table if not exists public.winner_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  file_url text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  payout_status text not null default 'unpaid' check (payout_status in ('unpaid', 'paid')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, draw_id)
);

create index if not exists winner_verifications_user_status_idx
  on public.winner_verifications (user_id, status, created_at desc);

create index if not exists winner_verifications_draw_status_idx
  on public.winner_verifications (draw_id, status, created_at desc);

alter table public.winner_verifications enable row level security;

create policy "Users can view their own verifications"
  on public.winner_verifications
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own verifications"
  on public.winner_verifications
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own verifications"
  on public.winner_verifications
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('winners', 'winners', false)
on conflict (id) do nothing;
