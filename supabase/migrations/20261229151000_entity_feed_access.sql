-- Let users collaborate on visible ideas and allow event attendees to be listed
-- only when the corresponding event itself is visible to them.
alter table public.idea_comments
  add constraint idea_comments_id_idea_unique unique (id, idea_id);
alter table public.idea_comments
  add constraint idea_comments_parent_same_idea_fk
  foreign key (parent_comment_id, idea_id)
  references public.idea_comments(id, idea_id)
  on delete cascade;

drop policy if exists "idea_collaborators_read" on public.idea_collaborators;
create policy "idea_collaborators_read"
on public.idea_collaborators for select to authenticated
using (app_private.can_view_idea(idea_id) or user_id = auth.uid());

drop policy if exists "idea_collaborators_insert" on public.idea_collaborators;
create policy "idea_collaborators_insert"
on public.idea_collaborators for insert to authenticated
with check (
  exists (select 1 from public.ideas i where i.id = idea_collaborators.idea_id and i.author_id = auth.uid())
  or (
    user_id = auth.uid()
    and collaborator_role in ('contributor','viewer')
    and status = 'active'
    and app_private.can_view_idea(idea_id)
  )
);

drop policy if exists "event_attendees_read_visible" on public.event_attendees;
create policy "event_attendees_read_visible"
on public.event_attendees for select to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.events e
    where e.id = event_attendees.event_id
      and (
        e.organizer_id = auth.uid()
        or e.visibility = 'public'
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