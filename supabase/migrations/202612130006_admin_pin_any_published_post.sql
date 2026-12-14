-- KONECTA: allow administrators to pin any published post despite owner-scoped post RLS.
-- The existing platform_pins table is the canonical Destaque registry; expires_at is the expiry field.
CREATE OR REPLACE FUNCTION public.konecta_native_pin_post(
  p_post_id uuid,
  p_duration_hours integer DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_author uuid;
  v_body text;
  v_author_name text;
  v_pin_id uuid;
  v_expires_at timestamptz;
  v_now timestamptz := now();
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_konecta_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem fixar publicações.';
  END IF;

  IF p_duration_hours IS NULL OR p_duration_hours NOT IN (24,48,72,96,120,144,168) THEN
    RAISE EXCEPTION 'Duração de fixação inválida.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.platform_pins pp
    WHERE pp.content_type = 'post'
      AND pp.content_id = p_post_id::text
      AND pp.is_active = true
      AND pp.starts_at <= v_now
      AND (pp.expires_at IS NULL OR pp.expires_at > v_now)
  ) THEN
    RAISE EXCEPTION 'Já está em Destaque.';
  END IF;

  -- SECURITY DEFINER intentionally bypasses posts_read_public_or_author RLS:
  -- admin can pin any public published post, regardless of its author.
  SELECT p.author_id, p.body
    INTO v_author, v_body
    FROM public.posts p
   WHERE p.id = p_post_id
     AND p.status = 'published'
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Publicação não encontrada ou não publicada.';
  END IF;

  SELECT coalesce(pr.display_name, pr.username, 'Membro KONECTA')
    INTO v_author_name
    FROM public.profiles pr
   WHERE pr.user_id = v_author
   LIMIT 1;

  v_expires_at := v_now + make_interval(hours => p_duration_hours);

  INSERT INTO public.platform_pins(
    content_type, content_id, title, summary, tag, route, link_url,
    pinned_by, author_name, is_active, priority, starts_at, expires_at, updated_at
  ) VALUES (
    'post', p_post_id::text,
    coalesce(nullif(left(trim(coalesce(v_body,'')),120),''),'Publicação em destaque'),
    left(coalesce(v_body,''),500),
    'Fixado pela administração',
    '/p/' || p_post_id::text,
    '/p/' || p_post_id::text,
    auth.uid(), v_author_name, true, 100, v_now, v_expires_at, v_now
  )
  ON CONFLICT (content_type, content_id)
    WHERE is_active = true AND content_id IS NOT NULL
  DO UPDATE SET
    title = EXCLUDED.title,
    summary = EXCLUDED.summary,
    tag = EXCLUDED.tag,
    route = EXCLUDED.route,
    link_url = EXCLUDED.link_url,
    pinned_by = EXCLUDED.pinned_by,
    author_name = EXCLUDED.author_name,
    is_active = true,
    priority = 100,
    starts_at = EXCLUDED.starts_at,
    expires_at = EXCLUDED.expires_at,
    updated_at = EXCLUDED.updated_at
  RETURNING id INTO v_pin_id;

  RETURN v_pin_id;
END;
$$;

REVOKE ALL ON FUNCTION public.konecta_native_pin_post(uuid,integer) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.konecta_native_pin_post(uuid,integer) TO authenticated;

NOTIFY pgrst, 'reload schema';
