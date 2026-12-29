-- Event and workshop discussion threads with per-event reply integrity.
create table if not exists public.event_comments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  parent_comment_id uuid,
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  status text not null default 'published' check (status = any (array['published','review','removed']::text[])),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint event_comments_id_event_unique unique (id, event_id),
  constraint event_comments_parent_same_event_fk
    foreign key (parent_comment_id, event_id)
    references public.event_comments(id, event_id)
    on delete cascade
);

create index if not exists event_comments_event_created_idx
  on public.event_comments(event_id, created_at desc);
create index if not exists event_comments_parent_idx
  on public.event_comments(parent_comment_id)
  where parent_comment_id is not null;

alter table public.event_comments enable row level security;

drop policy if exists "event_comments_read_visible_event" on public.event_comments;
create policy "event_comments_read_visible_event"
on public.event_comments for select to authenticated
using (
  author_id = auth.uid()
  or (
    status = 'published'
    and exists (
      select 1 from public.events e
      where e.id = event_comments.event_id
        and (
          e.organizer_id = auth.uid()
          or e.visibility = 'public'
          or exists (
            select 1 from public.event_attendees ea
            where ea.event_id = e.id and ea.user_id = auth.uid()
          )
          or (
            e.visibility = 'followers'
            and exists (
              select 1 from public.follows f
              where f.follower_id = auth.uid() and f.following_id = e.organizer_id
            )
          )
          or (
            e.visibility = 'community'
            and e.community_id is not null
            and exists (
              select 1 from public.community_members cm
              where cm.community_id = e.community_id and cm.user_id = auth.uid()
            )
          )
        )
    )
  )
);

drop policy if exists "event_comments_insert_visible_event" on public.event_comments;
create policy "event_comments_insert_visible_event"
on public.event_comments for insert to authenticated
with check (
  author_id = auth.uid()
  and status in ('published','review')
  and exists (
    select 1 from public.events e
    where e.id = event_comments.event_id
      and (
        e.organizer_id = auth.uid()
        or e.visibility = 'public'
        or exists (
          select 1 from public.event_attendees ea
          where ea.event_id = e.id and ea.user_id = auth.uid()
        )
        or (
          e.visibility = 'followers'
          and exists (
            select 1 from public.follows f
            where f.follower_id = auth.uid() and f.following_id = e.organizer_id
          )
        )
        or (
          e.visibility = 'community'
          and e.community_id is not null
          and exists (
            select 1 from public.community_members cm
            where cm.community_id = e.community_id and cm.user_id = auth.uid()
          )
        )
      )
  )
);

drop policy if exists "event_comments_update_author_or_organizer" on public.event_comments;
create policy "event_comments_update_author_or_organizer"
on public.event_comments for update to authenticated
using (
  author_id = auth.uid()
  or exists (
    select 1 from public.events e
    where e.id = event_comments.event_id and e.organizer_id = auth.uid()
  )
)
with check (
  author_id = auth.uid()
  or exists (
    select 1 from public.events e
    where e.id = event_comments.event_id and e.organizer_id = auth.uid()
  )
);

drop policy if exists "event_comments_delete_author_or_organizer" on public.event_comments;
create policy "event_comments_delete_author_or_organizer"
on public.event_comments for delete to authenticated
using (
  author_id = auth.uid()
  or exists (
    select 1 from public.events e
    where e.id = event_comments.event_id and e.organizer_id = auth.uid()
  )
);
