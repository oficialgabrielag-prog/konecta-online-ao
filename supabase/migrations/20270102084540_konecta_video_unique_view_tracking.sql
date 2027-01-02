-- KONECTA Reels: count one unique viewer per post and expose the count on videos.
create or replace function public.konecta_increment_video_views_from_post_view()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.videos
     set view_count = coalesce(view_count, 0) + 1
   where post_id = new.post_id
     and status = 'published';
  return new;
end;
$$;

revoke all on function public.konecta_increment_video_views_from_post_view() from public, anon, authenticated;

drop trigger if exists konecta_increment_video_views_from_post_view on public.post_views;
create trigger konecta_increment_video_views_from_post_view
after insert on public.post_views
for each row
execute function public.konecta_increment_video_views_from_post_view();

create or replace function public.record_video_view(p_video_id uuid)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_viewer_id uuid := auth.uid();
  v_post_id uuid;
  v_author_id uuid;
  v_video_status text;
  v_post_status text;
  v_visibility text;
  v_view_count bigint;
begin
  if v_viewer_id is null then
    raise exception 'É necessário iniciar sessão para registar uma visualização.';
  end if;

  select v.post_id, v.author_id, v.status, p.status, p.visibility
    into v_post_id, v_author_id, v_video_status, v_post_status, v_visibility
    from public.videos v
    join public.posts p on p.id = v.post_id
   where v.id = p_video_id;

  if not found
     or v_video_status <> 'published'
     or v_post_status <> 'published'
     or coalesce(v_visibility, 'private') <> 'public' then
    return 0;
  end if;

  select coalesce(v.view_count, 0)
    into v_view_count
    from public.videos v
   where v.id = p_video_id;

  -- Do not count the creator's own playback as a public view.
  if v_author_id = v_viewer_id then
    return coalesce(v_view_count, 0);
  end if;

  -- post_views is unique by (post_id, viewer_id), so repeated playback
  -- cannot inflate this unique-view counter.
  insert into public.post_views (post_id, viewer_id)
  values (v_post_id, v_viewer_id)
  on conflict (post_id, viewer_id) do nothing;

  select coalesce(v.view_count, 0)
    into v_view_count
    from public.videos v
   where v.id = p_video_id;

  return coalesce(v_view_count, 0);
end;
$$;

revoke all on function public.record_video_view(uuid) from public, anon;
grant execute on function public.record_video_view(uuid) to authenticated;

-- Reconcile existing totals without lowering any previously recorded count.
update public.videos v
   set view_count = greatest(
     coalesce(v.view_count, 0),
     (select count(*) from public.post_views pv where pv.post_id = v.post_id)
   )
 where v.status = 'published';
