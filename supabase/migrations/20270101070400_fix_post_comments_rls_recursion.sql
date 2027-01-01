create or replace function app_private.is_published_parent_comment(
  p_parent_comment_id uuid,
  p_post_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.post_comments parent
    where parent.id = p_parent_comment_id
      and parent.post_id = p_post_id
      and parent.status = 'published'
  );
$function$;

revoke all on function app_private.is_published_parent_comment(uuid, uuid) from public;
grant execute on function app_private.is_published_parent_comment(uuid, uuid) to authenticated;

drop policy if exists comments_insert_self on public.post_comments;

create policy comments_insert_self
on public.post_comments
for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and exists (
    select 1
    from public.posts p
    where p.id = post_comments.post_id
      and (
        p.author_id = (select auth.uid())
        or (
          p.status = 'published'
          and (
            p.visibility = 'public'
            or (
              p.community_id is not null
              and app_private.can_view_community_content(p.community_id)
            )
          )
        )
      )
  )
  and (
    parent_comment_id is null
    or app_private.is_published_parent_comment(
      post_comments.parent_comment_id,
      post_comments.post_id
    )
  )
);