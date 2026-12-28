-- Narrow public media authorization for the R2 video delivery Worker.
-- The function returns only a boolean and only for published videos attached to public posts.
create or replace function public.public_can_stream_video(p_storage_key text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.videos v
    join public.posts p on p.id = v.post_id
    where v.storage_provider = 'r2'
      and v.storage_key = p_storage_key
      and v.status = 'published'
      and p.status = 'published'
      and p.visibility = 'public'
  );
$$;

revoke all on function public.public_can_stream_video(text) from public, anon, authenticated;
grant execute on function public.public_can_stream_video(text) to anon, authenticated;

comment on function public.public_can_stream_video(text) is
  'Returns true only when the supplied R2 key belongs to a published video attached to a published public post.';
