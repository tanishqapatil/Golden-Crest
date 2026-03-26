alter table public.draw_entries
add column if not exists payout_status text not null default 'pending'
check (payout_status in ('pending', 'paid'));

alter table public.winnings
add column if not exists draw_id uuid references public.draws(id) on delete set null;

create index if not exists winnings_draw_id_idx
  on public.winnings (draw_id);
