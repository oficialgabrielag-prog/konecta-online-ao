CREATE TABLE IF NOT EXISTS public.organization_post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_post_id uuid NOT NULL REFERENCES public.organization_posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_comment_id uuid NULL REFERENCES public.organization_post_comments(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 4000),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','hidden','removed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS organization_post_comments_thread_idx
  ON public.organization_post_comments (organization_post_id, created_at ASC);
CREATE INDEX IF NOT EXISTS organization_post_comments_parent_idx
  ON public.organization_post_comments (parent_comment_id, created_at ASC);
ALTER TABLE public.organization_post_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS organization_post_comments_read_public ON public.organization_post_comments;
CREATE POLICY organization_post_comments_read_public
ON public.organization_post_comments FOR SELECT TO anon, authenticated
USING (
  status = 'published'
  AND EXISTS (
    SELECT 1 FROM public.organization_posts op
    WHERE op.id = organization_post_comments.organization_post_id
      AND op.status = 'published'
      AND op.visibility = 'public'
  )
);
DROP POLICY IF EXISTS organization_post_comments_insert_auth ON public.organization_post_comments;
CREATE POLICY organization_post_comments_insert_auth
ON public.organization_post_comments FOR INSERT TO authenticated
WITH CHECK (
  author_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.organization_posts op
    WHERE op.id = organization_post_comments.organization_post_id
      AND op.status = 'published'
      AND op.visibility = 'public'
  )
  AND (
    parent_comment_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.organization_post_comments parent
      WHERE parent.id = organization_post_comments.parent_comment_id
        AND parent.organization_post_id = organization_post_comments.organization_post_id
        AND parent.status = 'published'
    )
  )
);
DROP POLICY IF EXISTS organization_post_comments_update_self ON public.organization_post_comments;
CREATE POLICY organization_post_comments_update_self
ON public.organization_post_comments FOR UPDATE TO authenticated
USING (author_id = (SELECT auth.uid()))
WITH CHECK (author_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS organization_post_comments_delete_self ON public.organization_post_comments;
CREATE POLICY organization_post_comments_delete_self
ON public.organization_post_comments FOR DELETE TO authenticated
USING (author_id = (SELECT auth.uid()));
GRANT SELECT ON public.organization_post_comments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.organization_post_comments TO authenticated;
NOTIFY pgrst, 'reload schema';
