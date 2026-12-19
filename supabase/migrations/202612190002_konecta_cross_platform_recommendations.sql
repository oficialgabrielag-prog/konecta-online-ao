-- Cross-platform recommendations: opt-in only, public and moderated KONECTA posts.
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS share_to_medlink boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_posts_share_to_medlink_created
  ON public.posts (created_at DESC)
  WHERE share_to_medlink = true AND status = 'published' AND visibility = 'public';

CREATE OR REPLACE FUNCTION public.konecta_cross_recommendations(p_limit integer DEFAULT 8)
RETURNS TABLE (
  post_id uuid,
  body text,
  created_at timestamptz,
  author_name text,
  author_avatar_url text,
  origin_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    p.body,
    p.created_at,
    COALESCE(NULLIF(BTRIM(pr.display_name), ''), NULLIF(BTRIM(pr.username), ''), 'Membro KONECTA'),
    pr.avatar_url,
    'https://konectaangola.online/p/' || p.id::text
  FROM public.posts AS p
  JOIN public.profiles AS pr ON pr.user_id = p.author_id
  WHERE p.share_to_medlink = true
    AND p.status = 'published'
    AND p.visibility = 'public'
    AND p.community_id IS NULL
    AND COALESCE(p.is_product, false) = false
    AND NULLIF(BTRIM(p.body), '') IS NOT NULL
    AND pr.visibility = 'public'
    AND COALESCE(pr.account_status, 'active') = 'active'
    AND (pr.suspended_until IS NULL OR pr.suspended_until <= now())
  ORDER BY p.created_at DESC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 8), 12));
$$;

REVOKE ALL ON FUNCTION public.konecta_cross_recommendations(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.konecta_cross_recommendations(integer) TO anon, authenticated;
