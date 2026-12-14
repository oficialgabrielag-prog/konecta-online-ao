-- KONECTA: remove an active Destaque pin without changing the source post.
CREATE OR REPLACE FUNCTION public.konecta_native_unpin_post(
  p_post_id uuid
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_count integer := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_konecta_admin() THEN
    RAISE EXCEPTION 'Apenas administradores podem retirar publicações de Destaque.';
  END IF;

  UPDATE public.platform_pins
     SET is_active = false,
         updated_at = now()
   WHERE content_type = 'post'
     AND content_id = p_post_id::text
     AND is_active = true;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.konecta_native_unpin_post(uuid) FROM anon, PUBLIC;
GRANT EXECUTE ON FUNCTION public.konecta_native_unpin_post(uuid) TO authenticated;

NOTIFY pgrst, 'reload schema';
