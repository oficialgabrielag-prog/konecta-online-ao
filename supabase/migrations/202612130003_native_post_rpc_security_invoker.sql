-- Harden the native post RPCs already installed by 202612130002.
ALTER FUNCTION public.konecta_native_report_post(uuid,text,text) SECURITY INVOKER;
ALTER FUNCTION public.konecta_native_update_post(uuid,text) SECURITY INVOKER;
ALTER FUNCTION public.konecta_native_remove_post(uuid) SECURITY INVOKER;
ALTER FUNCTION public.konecta_native_pin_post(uuid,integer) SECURITY INVOKER;

REVOKE ALL ON FUNCTION public.konecta_native_report_post(uuid,text,text) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_update_post(uuid,text) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_remove_post(uuid) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.konecta_native_pin_post(uuid,integer) FROM anon, PUBLIC;

GRANT EXECUTE ON FUNCTION public.konecta_native_report_post(uuid,text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_update_post(uuid,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_remove_post(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.konecta_native_pin_post(uuid,integer) TO authenticated;
