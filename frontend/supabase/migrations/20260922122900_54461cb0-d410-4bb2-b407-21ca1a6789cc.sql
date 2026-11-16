
CREATE TYPE public.perfil_tipo AS ENUM ('QSMS_ADMIN', 'ALMOXARIFE');
CREATE TYPE public.lote_status AS ENUM ('RASCUNHO', 'ATIVO', 'CONCLUIDO', 'CANCELADO');
CREATE TYPE public.documento_status AS ENUM ('RASCUNHO', 'AGUARDANDO_ALMOXARIFE', 'AGUARDANDO_COLABORADOR', 'DIVERGENCIA', 'CONCLUIDO', 'EXPIRADO', 'CANCELADO');

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL DEFAULT '',
  perfil public.perfil_tipo NOT NULL DEFAULT 'ALMOXARIFE',
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.obras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.obras TO authenticated;
GRANT ALL ON public.obras TO service_role;
ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.usuarios_obras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  obra_id UUID NOT NULL REFERENCES public.obras(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_id, obra_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuarios_obras TO authenticated;
GRANT ALL ON public.usuarios_obras TO service_role;
ALTER TABLE public.usuarios_obras ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.colaboradores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  re TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  funcao TEXT,
  obra_id UUID REFERENCES public.obras(id) ON DELETE SET NULL,
  cc TEXT,
  telefone TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.colaboradores TO authenticated;
GRANT ALL ON public.colaboradores TO service_role;
ALTER TABLE public.colaboradores ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER colaboradores_updated_at BEFORE UPDATE ON public.colaboradores
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.lotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  referencia DATE NOT NULL DEFAULT current_date,
  obra_id UUID NOT NULL REFERENCES public.obras(id) ON DELETE RESTRICT,
  status public.lote_status NOT NULL DEFAULT 'RASCUNHO',
  criado_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lotes TO authenticated;
GRANT ALL ON public.lotes TO service_role;
ALTER TABLE public.lotes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.documentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lote_id UUID NOT NULL REFERENCES public.lotes(id) ON DELETE CASCADE,
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  status public.documento_status NOT NULL DEFAULT 'RASCUNHO',
  arquivo_original TEXT,
  arquivo_final TEXT,
  hash_original TEXT,
  hash_final TEXT,
  protocolo TEXT UNIQUE,
  confirmado_almoxarife_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  confirmado_almoxarife_em TIMESTAMPTZ,
  confirmado_colaborador_em TIMESTAMPTZ,
  token_hash TEXT,
  token_expira_em TIMESTAMPTZ,
  motivo_divergencia TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  concluido_em TIMESTAMPTZ
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documentos TO authenticated;
GRANT ALL ON public.documentos TO service_role;
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.eventos_documento (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documento_id UUID NOT NULL REFERENCES public.documentos(id) ON DELETE CASCADE,
  tipo_evento TEXT NOT NULL,
  usuario_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  data_hora TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip TEXT,
  user_agent TEXT,
  dados_adicionais JSONB
);
GRANT SELECT, INSERT ON public.eventos_documento TO authenticated;
GRANT ALL ON public.eventos_documento TO service_role;
ALTER TABLE public.eventos_documento ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_colaboradores_obra ON public.colaboradores(obra_id);
CREATE INDEX idx_lotes_obra ON public.lotes(obra_id);
CREATE INDEX idx_documentos_lote ON public.documentos(lote_id);
CREATE INDEX idx_eventos_documento ON public.eventos_documento(documento_id);

CREATE OR REPLACE FUNCTION public.is_qsms_admin() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND perfil = 'QSMS_ADMIN' AND ativo
  );
$$;

CREATE OR REPLACE FUNCTION public.tem_acesso_obra(_obra_id UUID) RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_qsms_admin() OR EXISTS (
    SELECT 1 FROM public.usuarios_obras uo
    WHERE uo.usuario_id = auth.uid() AND uo.obra_id = _obra_id
  );
$$;

CREATE POLICY "profiles_select_proprio_ou_admin" ON public.profiles FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_qsms_admin());
CREATE POLICY "profiles_insert_proprio" ON public.profiles FOR INSERT TO authenticated
WITH CHECK (id = auth.uid() AND perfil = 'ALMOXARIFE');
CREATE POLICY "profiles_admin_insert" ON public.profiles FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "profiles_update_nome_proprio" ON public.profiles FOR UPDATE TO authenticated
USING (id = auth.uid() AND NOT public.is_qsms_admin())
WITH CHECK (
  id = auth.uid()
  AND perfil = (SELECT p.perfil FROM public.profiles p WHERE p.id = auth.uid())
  AND ativo = (SELECT p.ativo FROM public.profiles p WHERE p.id = auth.uid())
);
CREATE POLICY "profiles_admin_update" ON public.profiles FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());

CREATE POLICY "obras_select" ON public.obras FOR SELECT TO authenticated
USING (public.tem_acesso_obra(id));
CREATE POLICY "obras_admin_insert" ON public.obras FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "obras_admin_update" ON public.obras FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());
CREATE POLICY "obras_admin_delete" ON public.obras FOR DELETE TO authenticated
USING (public.is_qsms_admin());

CREATE POLICY "usuarios_obras_select" ON public.usuarios_obras FOR SELECT TO authenticated
USING (usuario_id = auth.uid() OR public.is_qsms_admin());
CREATE POLICY "usuarios_obras_admin_insert" ON public.usuarios_obras FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "usuarios_obras_admin_update" ON public.usuarios_obras FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());
CREATE POLICY "usuarios_obras_admin_delete" ON public.usuarios_obras FOR DELETE TO authenticated
USING (public.is_qsms_admin());

CREATE POLICY "colaboradores_select" ON public.colaboradores FOR SELECT TO authenticated
USING (public.is_qsms_admin() OR (obra_id IS NOT NULL AND public.tem_acesso_obra(obra_id)));
CREATE POLICY "colaboradores_admin_insert" ON public.colaboradores FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "colaboradores_admin_update" ON public.colaboradores FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());
CREATE POLICY "colaboradores_admin_delete" ON public.colaboradores FOR DELETE TO authenticated
USING (public.is_qsms_admin());

CREATE POLICY "lotes_select" ON public.lotes FOR SELECT TO authenticated
USING (public.tem_acesso_obra(obra_id));
CREATE POLICY "lotes_admin_insert" ON public.lotes FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "lotes_admin_update" ON public.lotes FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());
CREATE POLICY "lotes_admin_delete" ON public.lotes FOR DELETE TO authenticated
USING (public.is_qsms_admin());

CREATE POLICY "documentos_select" ON public.documentos FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.lotes l WHERE l.id = lote_id AND public.tem_acesso_obra(l.obra_id)));
CREATE POLICY "documentos_admin_insert" ON public.documentos FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());
CREATE POLICY "documentos_admin_update" ON public.documentos FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());
CREATE POLICY "documentos_admin_delete" ON public.documentos FOR DELETE TO authenticated
USING (public.is_qsms_admin());

CREATE POLICY "eventos_select" ON public.eventos_documento FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.documentos d
  JOIN public.lotes l ON l.id = d.lote_id
  WHERE d.id = documento_id AND public.tem_acesso_obra(l.obra_id)
));
CREATE POLICY "eventos_insert" ON public.eventos_documento FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.documentos d
  JOIN public.lotes l ON l.id = d.lote_id
  WHERE d.id = documento_id AND public.tem_acesso_obra(l.obra_id)
));
