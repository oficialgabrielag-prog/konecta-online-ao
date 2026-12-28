-- Public aggregates only; individual save/share records remain private.
create or replace view public.video_engagement_counts
with (security_invoker = false)
as
select
  v.id as video_id,
  coalesce((select count(*) from public.video_saves s where s.video_id = v.id), 0)::bigint as saves_count,
  coalesce((
    select count(*)
    from public.content_shares cs
    where cs.target_id = v.id
      and cs.target_type = 'video'
  ), 0)::bigint as shares_count
from public.videos v
join public.posts p on p.id = v.post_id
where v.status = 'published'
  and p.status = 'published'
  and p.visibility = 'public';

revoke all on table public.video_engagement_counts from anon, public;
grant select on table public.video_engagement_counts to authenticated;

notify pgrst, 'reload schema';
