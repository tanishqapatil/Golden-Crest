create extension if not exists pgcrypto;

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  played_on date not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists scores_user_id_created_at_idx
  on public.scores (user_id, created_at desc);

create index if not exists scores_user_id_played_on_idx
  on public.scores (user_id, played_on desc);

alter table public.scores enable row level security;

create policy "Users can view their own scores"
  on public.scores
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own scores"
  on public.scores
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own scores"
  on public.scores
  for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.trim_scores_to_five()
returns trigger
language plpgsql
as $$
begin
  delete from public.scores
  where id in (
    select id
    from public.scores
    where user_id = new.user_id
    order by created_at asc, id asc
    offset 5
  );

  return new;
end;
$$;

drop trigger if exists trim_scores_after_insert on public.scores;

create trigger trim_scores_after_insert
after insert on public.scores
for each row
execute function public.trim_scores_to_five();
