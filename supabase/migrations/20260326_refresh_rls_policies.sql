create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.scores enable row level security;
alter table public.charities enable row level security;
alter table public.charity_contributions enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winnings enable row level security;
alter table public.winner_verifications enable row level security;

drop policy if exists "Users can view their own scores" on public.scores;
drop policy if exists "Users can insert their own scores" on public.scores;
drop policy if exists "Users can delete their own scores" on public.scores;
drop policy if exists "Users can view their own charity contribution" on public.charity_contributions;
drop policy if exists "Users can insert their own charity contribution" on public.charity_contributions;
drop policy if exists "Users can update their own charity contribution" on public.charity_contributions;
drop policy if exists "Users can view their own verifications" on public.winner_verifications;
drop policy if exists "Users can insert their own verifications" on public.winner_verifications;
drop policy if exists "Users can update their own verifications" on public.winner_verifications;
drop policy if exists "Authenticated users can view draws" on public.draws;
drop policy if exists "Users can view their own draw entries" on public.draw_entries;
drop policy if exists "Anyone can view charities" on public.charities;
drop policy if exists "Users can view their own winnings" on public.winnings;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Admins can manage profiles" on public.profiles;
drop policy if exists "Users can manage their own scores" on public.scores;
drop policy if exists "Admins can manage scores" on public.scores;
drop policy if exists "Authenticated users can read charities" on public.charities;
drop policy if exists "Admins can manage charities" on public.charities;
drop policy if exists "Users can manage their own charity contributions" on public.charity_contributions;
drop policy if exists "Admins can manage charity contributions" on public.charity_contributions;
drop policy if exists "Authenticated users can read draws" on public.draws;
drop policy if exists "Admins can manage draws" on public.draws;
drop policy if exists "Users can read their own draw entries" on public.draw_entries;
drop policy if exists "Admins can manage draw entries" on public.draw_entries;
drop policy if exists "Users can read their own winnings" on public.winnings;
drop policy if exists "Admins can manage winnings" on public.winnings;
drop policy if exists "Users can manage their own winner verifications" on public.winner_verifications;
drop policy if exists "Admins can manage winner verifications" on public.winner_verifications;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

create policy "Users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id or public.is_admin());

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

create policy "Admins can manage profiles"
  on public.profiles
  for delete
  to authenticated
  using (public.is_admin());

create policy "Users can manage their own scores"
  on public.scores
  for all
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Admins can manage scores"
  on public.scores
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Authenticated users can read charities"
  on public.charities
  for select
  to authenticated
  using (true);

create policy "Admins can manage charities"
  on public.charities
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can manage their own charity contributions"
  on public.charity_contributions
  for all
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Admins can manage charity contributions"
  on public.charity_contributions
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Authenticated users can read draws"
  on public.draws
  for select
  to authenticated
  using (true);

create policy "Admins can manage draws"
  on public.draws
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can read their own draw entries"
  on public.draw_entries
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins can manage draw entries"
  on public.draw_entries
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can read their own winnings"
  on public.winnings
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins can manage winnings"
  on public.winnings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users can manage their own winner verifications"
  on public.winner_verifications
  for all
  to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Admins can manage winner verifications"
  on public.winner_verifications
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
