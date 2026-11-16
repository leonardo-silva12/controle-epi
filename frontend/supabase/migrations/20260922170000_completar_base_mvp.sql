-- Completa a base inicial do MVP: bucket privado, perfil automático e bootstrap seguro do primeiro QSMS.

INSERT INTO storage.buckets (id, name, public)
VALUES ('documentos', 'documentos', false)
ON CONFLICT (id) DO UPDATE SET public = false;

CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, perfil, ativo)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'nome', ''), split_part(COALESCE(NEW.email, ''), '@', 1)),
    'ALMOXARIFE',
    true
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_create_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_create_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

-- Garante perfil para usuários que já existiam antes desta migration.
INSERT INTO public.profiles (id, nome, perfil, ativo)
SELECT
  u.id,
  COALESCE(NULLIF(u.raw_user_meta_data ->> 'nome', ''), split_part(COALESCE(u.email, ''), '@', 1)),
  'ALMOXARIFE'::public.perfil_tipo,
  true
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- O primeiro usuário autenticado pode assumir QSMS somente enquanto nenhum QSMS existir.
-- Depois do primeiro bootstrap, a função deixa de promover novos usuários.
CREATE OR REPLACE FUNCTION public.assumir_admin_inicial()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  alterados INTEGER := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('central_aceites_admin_inicial'));

  IF EXISTS (SELECT 1 FROM public.profiles WHERE perfil = 'QSMS_ADMIN') THEN
    RETURN false;
  END IF;

  UPDATE public.profiles
  SET perfil = 'QSMS_ADMIN', ativo = true
  WHERE id = auth.uid();

  GET DIAGNOSTICS alterados = ROW_COUNT;
  RETURN alterados = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.assumir_admin_inicial() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assumir_admin_inicial() TO authenticated;

-- Evita política recursiva e mantém alterações de perfil centralizadas no QSMS.
DROP POLICY IF EXISTS "profiles_update_nome_proprio" ON public.profiles;

