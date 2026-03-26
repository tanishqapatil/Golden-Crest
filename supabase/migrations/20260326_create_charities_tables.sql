create extension if not exists pgcrypto;

create table if not exists public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  image_url text not null,
  website text not null,
  featured boolean not null default false
);

create table if not exists public.charity_contributions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  charity_id uuid not null references public.charities(id) on delete cascade,
  percentage integer not null check (percentage >= 10)
);

create index if not exists charities_featured_idx
  on public.charities (featured);

create index if not exists charity_contributions_charity_id_idx
  on public.charity_contributions (charity_id);

alter table public.charities enable row level security;
alter table public.charity_contributions enable row level security;

create policy "Anyone can view charities"
  on public.charities
  for select
  to anon, authenticated
  using (true);

create policy "Users can view their own charity contribution"
  on public.charity_contributions
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own charity contribution"
  on public.charity_contributions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own charity contribution"
  on public.charity_contributions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
