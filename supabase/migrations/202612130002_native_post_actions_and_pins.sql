-- KONECTA native post actions: secure reporting, owner/admin editing, soft deletion and admin pins.
-- Reuses the existing platform_pins table so native and web Highlights stay in sync.

CREATE TABLE IF NOT EXISTS public.native_post_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (length(trim(reason)) BETWEEN 3 AND 120),
  details text NULL CHECK (details IS NULL OR length(details) <= 1000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewing','resolved','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_native_post_reports_open_created
  ON public.native_post_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_native_post_reports_post
  ON public.native_post_reports(post_id, created_at DESC);

ALTER TABLE public.native_post_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS native_post_reports_admin_read ON public.native_post_reports;
CREATE POLICY native_post_reports_admin_read ON public.native_post_reports
  FOR SELECT TO authenticated USING (public.is_konecta_admin());
DROP POLICY IF EXISTS native_post_reports_insert_own ON public.native_post_reports;
CREATE POLICY native_post_reports_insert_own ON public.native_post_reports
  FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());

REVOKE ALL ON public.native_post_reports FROM anon, authenticated;
GRANT SELECT, INSERT ON public.native_post_reports TO authenticated;

CREATE OR REPLACE FUNCTION public.konecta_native_report_post(
  p_post_id uuid,
  p_reason text,
  p_details text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE v_report_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Autenticação necessária.'; END IF;
  IF length(trim(coalesce(p_reason,''))) < 3 OR length(trim(p_reason)) > 120 THEN
    RAISE EXCEPTION 'Seleciona um motivo válido para a denúncia.';
  END IF;
  IF p_details IS NOT NULL AND length(p_details) > 1000 THEN
    RAISE EXCEPTION 'A descrição da denúncia é demasiado longa.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.posts WHERE id=p_post_id AND status='published') THEN
    RAISE EXCEPTION 'Publicação não encontrada ou indisponível.';
  END IF;
  INSERT INTO public.native_post_reports(post_id,reporter_id,reason,details)
  VALUES(p_post_id,auth.uid(),trim(p_reason),nullif(trim(coalesce(p_details,'')),''))
  RETURNING id INTO v_report_id;
  RETURN v_report_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.konecta_native_update_post(
  p_post_id uuid,
  p_body text
) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE v_author uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Autenticação necessária.'; END IF;
  IF p_body IS NULL OR length(trim(p_body)) > 5000 THEN
    RAISE EXCEPTION 'O texto deve ter no máximo 5000 caracteres.';
  END IF;
  SELECT author_id INTO v_author FROM public.posts WHERE id=p_post_id AND status='published' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Publicação não encontrada.'; END IF;
  IF v_author <> auth.uid() AND NOT public.is_konecta_admin() THEN
    RAISE EXCEPTION 'Sem permissão para editar esta publicação.';
  END IF;
  UPDATE public.posts SET body=trim(p_body),updated_at=now() WHERE id=p_post_id;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.konecta_native_remove_post(p_post_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE v_author uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Autenticação necessária.'; END IF;
  SELECT author_id INTO v_author FROM public.posts WHERE id=p_post_id AND status <> 'removed' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Publicação não encontrada.'; END IF;
  IF v_author <> auth.uid() AND NOT public.is_konecta_admin() THEN
    RAISE EXCEPTION 'Sem permissão para eliminar esta publicação.';
  END IF;
  UPDATE public.posts SET status='removed',updated_at=now() WHERE id=p_post_id;
  UPDATE public.platform_pins SET is_active=false,updated_at=now()
    WHERE content_type='post' AND content_id=p_post_id::text AND is_active=true;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.konecta_native_pin_post(
  p_post_id uuid,
  p_duration_hours integer DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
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
  IF p_duration_hours IS NOT NULL AND p_duration_hours NOT IN (24,48,72,96,120,144,168,336,720,2160,3600,7200,8760) THEN
    RAISE EXCEPTION 'Duração de fixação inválida.';
  END IF;
  SELECT author_id,body INTO v_author,v_body
    FROM public.posts WHERE id=p_post_id AND status='published' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Publicação não encontrada ou não publicada.'; END IF;
  SELECT coalesce(display_name,username,'Membro KONECTA') INTO v_author_name
    FROM public.profiles WHERE user_id=v_author LIMIT 1;
  v_expires_at := CASE WHEN p_duration_hours IS NULL THEN NULL
    ELSE v_now + make_interval(hours => p_duration_hours) END;

  INSERT INTO public.platform_pins(
    content_type,content_id,title,summary,tag,route,link_url,pinned_by,author_name,
    is_active,priority,starts_at,expires_at,updated_at
  ) VALUES (
    'post',p_post_id::text,
    coalesce(nullif(left(trim(coalesce(v_body,'')),120),''),'Publicação em destaque'),
    left(coalesce(v_body,''),500),'Fixado pela administração',
    '/p/'||p_post_id::text,'/p/'||p_post_id::text,auth.uid(),v_author_name,
    true,100,v_now,v_expires_at,v_now
  )
  ON CONFLICT (content_type,content_id) WHERE is_active=true AND content_id IS NOT NULL
  DO UPDATE SET
    title=EXCLUDED.title,summary=EXCLUDED.summary,tag=EXCLUDED.tag,
    route=EXCLUDED.route,link_url=EXCLUDED.link_url,pinned_by=EXCLUDED.pinned_by,
    author_name=EXCLUDED.author_name,is_active=true,priority=100,
    starts_at=EXCLUDED.starts_at,expires_at=EXCLUDED.expires_at,updated_at=EXCLUDED.updated_at
  RETURNING id INTO v_pin_id;
  RETURN v_pin_id;
END;
$$;

REVOKE ALL ON FUNCTION public.konecta_native_report_post(uuid,text,text) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_update_post(uuid,text) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_remove_post(uuid) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_pin_post(uuid,integer) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.konecta_native_report_post(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_update_post(uuid,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_remove_post(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_pin_post(uuid,integer) TO authenticated;
