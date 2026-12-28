-- Dedicated video bookmarks. The existing saved_posts table only targets posts.
create table if not exists public.video_saves (
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint video_saves_pkey primary key (video_id, user_id)
);

create index if not exists idx_video_saves_user_created
  on public.video_saves (user_id, created_at desc);
create index if not exists idx_video_saves_video
  on public.video_saves (video_id);

alter table public.video_saves enable row level security;
revoke all on table public.video_saves from anon, authenticated;
grant select, insert, delete on table public.video_saves to authenticated;

drop policy if exists video_saves_read_own on public.video_saves;
create policy video_saves_read_own
  on public.video_saves for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists video_saves_insert_own on public.video_saves;
create policy video_saves_insert_own
  on public.video_saves for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.videos v
      where v.id = video_saves.video_id
        and v.status = 'published'
        and (
          v.author_id = (select auth.uid())
          or exists (
            select 1
            from public.posts p
            where p.id = v.post_id
              and p.status = 'published'
              and p.visibility = 'public'
          )
        )
    )
  );

drop policy if exists video_saves_delete_own on public.video_saves;
create policy video_saves_delete_own
  on public.video_saves for delete
  to authenticated
  using (user_id = (select auth.uid()));

create or replace view public.video_save_counts
with (security_invoker = false)
as
select s.video_id, count(*)::bigint as saves_count
from public.video_saves s
join public.videos v on v.id = s.video_id
join public.posts p on p.id = v.post_id
where v.status = 'published'
  and p.status = 'published'
  and p.visibility = 'public'
group by s.video_id;

revoke all on table public.video_save_counts from anon, public;
grant select on table public.video_save_counts to authenticated;

notify pgrst, 'reload schema';
