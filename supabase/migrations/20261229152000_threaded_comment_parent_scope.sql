-- Enforce that a threaded reply always belongs to the same parent feed item.
alter table public.post_comments
  add constraint post_comments_id_post_unique unique (id, post_id);
alter table public.post_comments
  add constraint post_comments_parent_same_post_fk
  foreign key (parent_comment_id, post_id)
  references public.post_comments(id, post_id)
  on delete cascade;

alter table public.organization_post_comments
  add constraint organization_post_comments_id_post_unique unique (id, organization_post_id);
alter table public.organization_post_comments
  add constraint organization_post_comments_parent_same_post_fk
  foreign key (parent_comment_id, organization_post_id)
  references public.organization_post_comments(id, organization_post_id)
  on delete cascade;

alter table public.project_comments
  add constraint project_comments_id_project_unique unique (id, project_id);
alter table public.project_comments
  add constraint project_comments_parent_same_project_fk
  foreign key (parent_comment_id, project_id)
  references public.project_comments(id, project_id)
  on delete cascade;