-- Votação de enquetes comunitárias com resultados agregados (sem expor votantes).
create or replace function public.get_community_poll_results(p_poll_id uuid)
returns table(option_id uuid, option_text text, vote_count bigint, total_votes bigint, my_vote boolean)
language plpgsql
stable
security definer
set search_path = public, app_private
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Inicia sessão para consultar esta votação.';
  end if;
  if not exists (
    select 1
    from public.post_polls po
    join public.posts p on p.id = po.post_id
    where po.id = p_poll_id
      and (
        p.author_id = v_user
        or (
          p.status = 'published'
          and (
            p.visibility = 'public'
            or (p.community_id is not null and app_private.can_view_community_content(p.community_id))
          )
        )
      )
  ) then
    raise exception 'Não tens acesso a esta votação.';
  end if;

  return query
  with tally as (
    select op.id, op.option_text, count(pv.option_id)::bigint as votes
    from public.poll_options op
    left join public.poll_votes pv on pv.option_id = op.id and pv.poll_id = p_poll_id
    where op.poll_id = p_poll_id
    group by op.id, op.option_text, op.position
    order by op.position
  )
  select t.id, t.option_text, t.votes,
    coalesce(sum(t.votes) over (), 0)::bigint,
    exists (
      select 1 from public.poll_votes mine
      where mine.poll_id = p_poll_id and mine.option_id = t.id and mine.user_id = v_user
    )
  from tally t;
end;
$$;

create or replace function public.vote_community_poll(p_poll_id uuid, p_option_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public, app_private
as $$
declare
  v_user uuid := auth.uid();
  v_allow_multiple boolean;
begin
  if v_user is null then
    raise exception 'Inicia sessão para votar.';
  end if;

  select po.allow_multiple into v_allow_multiple
  from public.post_polls po
  join public.posts p on p.id = po.post_id
  where po.id = p_poll_id
    and (
      p.author_id = v_user
      or (
        p.status = 'published'
        and (
          p.visibility = 'public'
          or (p.community_id is not null and app_private.can_view_community_content(p.community_id))
        )
      )
    )
    and (po.closes_at is null or po.closes_at > now());

  if v_allow_multiple is null then
    raise exception 'Esta votação não está disponível.';
  end if;

  if not exists (select 1 from public.poll_options op where op.id = p_option_id and op.poll_id = p_poll_id) then
    raise exception 'Opção inválida para esta votação.';
  end if;

  if not v_allow_multiple then
    delete from public.poll_votes where poll_id = p_poll_id and user_id = v_user;
  end if;

  insert into public.poll_votes(poll_id, option_id, user_id)
  values (p_poll_id, p_option_id, v_user)
  on conflict (poll_id, option_id, user_id) do nothing;
end;
$$;

revoke all on function public.get_community_poll_results(uuid) from public;
revoke all on function public.vote_community_poll(uuid, uuid) from public;
grant execute on function public.get_community_poll_results(uuid) to authenticated;
grant execute on function public.vote_community_poll(uuid, uuid) to authenticated;
