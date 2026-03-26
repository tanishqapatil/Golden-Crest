create or replace function public.trim_scores_to_five()
returns trigger
language plpgsql
as $$
begin
  delete from public.scores
  where user_id = new.user_id
    and id in (
      select id
      from public.scores
      where user_id = new.user_id
      order by created_at desc, id desc
      offset 5
    );

  return new;
end;
$$;
