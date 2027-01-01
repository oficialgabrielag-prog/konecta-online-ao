-- KONECTA Core 2027: server-ranked people discovery and actionable friend-request notifications.
create or replace function app_private.get_konecta_friend_suggestions(p_limit integer default 12)
returns table (
  user_id uuid,
  display_name text,
  username text,
  avatar_url text,
  is_verified boolean,
  recommendation_score numeric,
  recommendation_reason text
)
language sql
stable
security definer
set search_path = ''
as $function$
  with current_user_row as (
    select auth.uid() as id
  ),
  mutual_network as (
    select candidate.following_id as id, count(*)::numeric as mutual_count
    from public.follows mine
    join public.follows candidate
      on candidate.follower_id = mine.following_id
    where mine.follower_id = (select id from current_user_row)
      and candidate.following_id <> (select id from current_user_row)
    group by candidate.following_id
  ),
  shared_communities as (
    select theirs.user_id as id, count(*)::numeric as shared_count
    from public.community_members mine
    join public.community_members theirs
      on theirs.community_id = mine.community_id
    join public.communities community
      on community.id = mine.community_id
     and community.visibility = 'public'
    where mine.user_id = (select id from current_user_row)
      and theirs.user_id <> (select id from current_user_row)
    group by theirs.user_id
  ),
  follower_counts as (
    select following_id as id, count(*)::numeric as followers
    from public.follows
    group by following_id
  ),
  candidates as (
    select
      p.user_id,
      p.display_name,
      p.username,
      p.avatar_url,
      p.is_verified,
      p.created_at,
      coalesce(m.mutual_count, 0) as mutual_count,
      coalesce(c.shared_count, 0) as shared_count,
      coalesce(f.followers, 0) as followers,
      (
        coalesce(m.mutual_count, 0) * 5
        + coalesce(c.shared_count, 0) * 3
        + least(coalesce(f.followers, 0), 100) * 0.04
        + case when p.created_at > now() - interval '30 days' then 1.5 else 0 end
      )::numeric as score
    from public.profiles p
    left join mutual_network m on m.id = p.user_id
    left join shared_communities c on c.id = p.user_id
    left join follower_counts f on f.id = p.user_id
    where p.user_id <> (select id from current_user_row)
      and p.visibility = 'public'
      and p.account_status = 'active'
      and not exists (
        select 1 from public.follows own_follow
        where own_follow.follower_id = (select id from current_user_row)
          and own_follow.following_id = p.user_id
      )
      and not exists (
        select 1 from public.friend_requests fr
        where fr.status = 'pending'
          and ((fr.sender_id = (select id from current_user_row) and fr.receiver_id = p.user_id)
            or (fr.receiver_id = (select id from current_user_row) and fr.sender_id = p.user_id))
      )
      and not exists (
        select 1 from public.user_blocks b
        where (b.blocker_id = (select id from current_user_row) and b.blocked_id = p.user_id)
           or (b.blocker_id = p.user_id and b.blocked_id = (select id from current_user_row))
      )
  )
  select
    c.user_id,
    c.display_name,
    c.username,
    c.avatar_url,
    c.is_verified,
    c.score,
    case
      when c.mutual_count > 0 then 'Têm ' || c.mutual_count::integer::text || ' ligação(ões) em comum'
      when c.shared_count > 0 then 'Participam em comunidades em comum'
      when c.created_at > now() - interval '30 days' then 'Novo membro da KONECTA'
      else 'Sugestão da rede KONECTA'
    end
  from candidates c
  order by c.score desc, c.created_at desc, c.user_id
  limit greatest(1, least(coalesce(p_limit, 12), 40));
$function$;

revoke all on function app_private.get_konecta_friend_suggestions(integer) from public, anon;
grant execute on function app_private.get_konecta_friend_suggestions(integer) to authenticated;

create or replace function public.get_konecta_friend_suggestions(p_limit integer default 12)
returns table (
  user_id uuid,
  display_name text,
  username text,
  avatar_url text,
  is_verified boolean,
  recommendation_score numeric,
  recommendation_reason text
)
language sql
stable
security invoker
set search_path = ''
as $function$
  select * from app_private.get_konecta_friend_suggestions(p_limit);
$function$;

revoke all on function public.get_konecta_friend_suggestions(integer) from public, anon;
grant execute on function public.get_konecta_friend_suggestions(integer) to authenticated;

create or replace function app_private.notify_friend_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    perform app_private.push_notification(
      new.receiver_id,
      new.sender_id,
      'friend_request',
      'Novo pedido de amizade',
      app_private.display_name_of(new.sender_id) || ' enviou-te um pedido de amizade.',
      'friend_request',
      new.id,
      'friend_requests'
    );
  elsif new.status is distinct from old.status and new.status = 'accepted' then
    perform app_private.push_notification(
      new.sender_id,
      new.receiver_id,
      'friend_request_accepted',
      'Pedido aceite',
      app_private.display_name_of(new.receiver_id) || ' aceitou o teu pedido de amizade.',
      'profile',
      new.receiver_id,
      'friend_requests'
    );
  end if;
  return new;
end;
$function$;

comment on function public.get_konecta_friend_suggestions(integer) is
  'KONECTA Discovery Agent: dynamic friend recommendations from mutual follows, shared communities, account freshness and network strength.';
