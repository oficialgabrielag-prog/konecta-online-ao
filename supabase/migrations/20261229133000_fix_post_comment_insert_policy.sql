DROP POLICY IF EXISTS comments_insert_self ON public.post_comments;
CREATE POLICY comments_insert_self
ON public.post_comments
FOR INSERT
TO authenticated
WITH CHECK (
  author_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.posts p
    WHERE p.id = post_comments.post_id
      AND (
        p.author_id = (SELECT auth.uid())
        OR (
          p.status = 'published'
          AND (
            p.visibility = 'public'
            OR (
              p.community_id IS NOT NULL
              AND app_private.can_view_community_content(p.community_id)
            )
          )
        )
      )
  )
  AND (
    post_comments.parent_comment_id IS NULL
    OR EXISTS (
      SELECT 1
      FROM public.post_comments parent
      WHERE parent.id = post_comments.parent_comment_id
        AND parent.post_id = post_comments.post_id
        AND parent.status = 'published'
    )
  )
);
