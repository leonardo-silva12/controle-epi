
REVOKE ALL ON FUNCTION public.is_qsms_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.tem_acesso_obra(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_qsms_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.tem_acesso_obra(UUID) TO authenticated, service_role;
