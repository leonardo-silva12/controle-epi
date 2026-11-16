-- Etapa 2 revisada: retirada do SIGOB -> conferência -> aceite presencial na obra.
-- Mantém as tabelas antigas de lotes/documentos por compatibilidade, mas o novo fluxo
-- passa a usar retiradas, itens e aceites imutáveis.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'retirada_status') THEN
    CREATE TYPE public.retirada_status AS ENUM ('AGUARDANDO_ACEITE', 'CONCLUIDA', 'CANCELADA');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'retirada_origem') THEN
    CREATE TYPE public.retirada_origem AS ENUM ('SIMULADO', 'SIGOB');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.retiradas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id UUID NOT NULL REFERENCES public.obras(id) ON DELETE RESTRICT,
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  sigob_id TEXT UNIQUE,
  origem public.retirada_origem NOT NULL DEFAULT 'SIMULADO',
  data_retirada TIMESTAMPTZ NOT NULL DEFAULT now(),
  status public.retirada_status NOT NULL DEFAULT 'AGUARDANDO_ACEITE',
  criado_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.retirada_itens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  retirada_id UUID NOT NULL REFERENCES public.retiradas(id) ON DELETE CASCADE,
  codigo_item TEXT,
  descricao_item TEXT NOT NULL,
  quantidade NUMERIC(12,3) NOT NULL CHECK (quantidade > 0),
  unidade TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.aceites_epi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  retirada_id UUID NOT NULL UNIQUE REFERENCES public.retiradas(id) ON DELETE RESTRICT,
  protocolo TEXT NOT NULL UNIQUE,
  termo_versao TEXT NOT NULL,
  termo_texto TEXT NOT NULL,
  snapshot JSONB NOT NULL,
  snapshot_hash TEXT NOT NULL,
  assinatura_arquivo TEXT NOT NULL,
  assinatura_hash TEXT NOT NULL,
  confirmado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assinado_em_dispositivo TIMESTAMPTZ,
  registrado_em_servidor TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip TEXT,
  user_agent TEXT,
  metadados JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.eventos_aceite (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  retirada_id UUID NOT NULL REFERENCES public.retiradas(id) ON DELETE CASCADE,
  aceite_id UUID REFERENCES public.aceites_epi(id) ON DELETE SET NULL,
  tipo_evento TEXT NOT NULL,
  usuario_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  data_hora TIMESTAMPTZ NOT NULL DEFAULT now(),
  dados_adicionais JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_retiradas_obra_status ON public.retiradas(obra_id, status);
CREATE INDEX IF NOT EXISTS idx_retiradas_colaborador ON public.retiradas(colaborador_id);
CREATE INDEX IF NOT EXISTS idx_retiradas_data ON public.retiradas(data_retirada DESC);
CREATE INDEX IF NOT EXISTS idx_retirada_itens_retirada ON public.retirada_itens(retirada_id);
CREATE INDEX IF NOT EXISTS idx_eventos_aceite_retirada ON public.eventos_aceite(retirada_id, data_hora DESC);

DROP TRIGGER IF EXISTS retiradas_updated_at ON public.retiradas;
CREATE TRIGGER retiradas_updated_at BEFORE UPDATE ON public.retiradas
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.retiradas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.retirada_itens TO authenticated;
GRANT SELECT ON public.aceites_epi TO authenticated;
GRANT SELECT ON public.eventos_aceite TO authenticated;
GRANT ALL ON public.retiradas, public.retirada_itens, public.aceites_epi, public.eventos_aceite TO service_role;

ALTER TABLE public.retiradas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retirada_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aceites_epi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos_aceite ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "retiradas_select" ON public.retiradas;
CREATE POLICY "retiradas_select" ON public.retiradas FOR SELECT TO authenticated
USING (public.tem_acesso_obra(obra_id));

DROP POLICY IF EXISTS "retiradas_admin_insert" ON public.retiradas;
CREATE POLICY "retiradas_admin_insert" ON public.retiradas FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());

DROP POLICY IF EXISTS "retiradas_admin_update" ON public.retiradas;
CREATE POLICY "retiradas_admin_update" ON public.retiradas FOR UPDATE TO authenticated
USING (public.is_qsms_admin() AND status <> 'CONCLUIDA')
WITH CHECK (public.is_qsms_admin());

DROP POLICY IF EXISTS "retiradas_admin_delete" ON public.retiradas;
CREATE POLICY "retiradas_admin_delete" ON public.retiradas FOR DELETE TO authenticated
USING (public.is_qsms_admin() AND status <> 'CONCLUIDA');

DROP POLICY IF EXISTS "retirada_itens_select" ON public.retirada_itens;
CREATE POLICY "retirada_itens_select" ON public.retirada_itens FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND public.tem_acesso_obra(r.obra_id)
  )
);

DROP POLICY IF EXISTS "retirada_itens_admin_insert" ON public.retirada_itens;
CREATE POLICY "retirada_itens_admin_insert" ON public.retirada_itens FOR INSERT TO authenticated
WITH CHECK (
  public.is_qsms_admin() AND EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND r.status = 'AGUARDANDO_ACEITE'
  )
);

DROP POLICY IF EXISTS "retirada_itens_admin_update" ON public.retirada_itens;
CREATE POLICY "retirada_itens_admin_update" ON public.retirada_itens FOR UPDATE TO authenticated
USING (
  public.is_qsms_admin() AND EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND r.status = 'AGUARDANDO_ACEITE'
  )
)
WITH CHECK (public.is_qsms_admin());

DROP POLICY IF EXISTS "retirada_itens_admin_delete" ON public.retirada_itens;
CREATE POLICY "retirada_itens_admin_delete" ON public.retirada_itens FOR DELETE TO authenticated
USING (
  public.is_qsms_admin() AND EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND r.status = 'AGUARDANDO_ACEITE'
  )
);

DROP POLICY IF EXISTS "aceites_epi_select" ON public.aceites_epi;
CREATE POLICY "aceites_epi_select" ON public.aceites_epi FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND public.tem_acesso_obra(r.obra_id)
  )
);

DROP POLICY IF EXISTS "eventos_aceite_select" ON public.eventos_aceite;
CREATE POLICY "eventos_aceite_select" ON public.eventos_aceite FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND public.tem_acesso_obra(r.obra_id)
  )
);

-- Bucket privado para a imagem da assinatura. A assinatura só pode ser enviada por
-- almoxarife ativo, para retirada pendente e vinculada a uma de suas obras.
INSERT INTO storage.buckets (id, name, public)
VALUES ('aceites', 'aceites', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "aceites_bucket_select" ON storage.objects;
CREATE POLICY "aceites_bucket_select" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'aceites'
  AND (storage.foldername(name))[1] = 'retiradas'
  AND EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id::text = (storage.foldername(name))[2]
      AND public.tem_acesso_obra(r.obra_id)
  )
);

DROP POLICY IF EXISTS "aceites_bucket_insert" ON storage.objects;
CREATE POLICY "aceites_bucket_insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'aceites'
  AND (storage.foldername(name))[1] = 'retiradas'
  AND EXISTS (
    SELECT 1
    FROM public.retiradas r
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE r.id::text = (storage.foldername(name))[2]
      AND r.status = 'AGUARDANDO_ACEITE'
      AND p.perfil = 'ALMOXARIFE'
      AND p.ativo = true
      AND public.tem_acesso_obra(r.obra_id)
  )
);

DROP POLICY IF EXISTS "aceites_bucket_delete_pendente" ON storage.objects;
CREATE POLICY "aceites_bucket_delete_pendente" ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'aceites'
  AND (storage.foldername(name))[1] = 'retiradas'
  AND EXISTS (
    SELECT 1
    FROM public.retiradas r
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE r.id::text = (storage.foldername(name))[2]
      AND r.status = 'AGUARDANDO_ACEITE'
      AND p.perfil = 'ALMOXARIFE'
      AND p.ativo = true
      AND public.tem_acesso_obra(r.obra_id)
  )
);

-- Registro atômico do aceite. O snapshot é montado no servidor a partir dos dados
-- da retirada, evitando que o navegador decida o conteúdo que ficará como evidência.
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.registrar_aceite_epi(
  _retirada_id UUID,
  _assinatura_arquivo TEXT,
  _assinatura_hash TEXT,
  _assinado_em_dispositivo TIMESTAMPTZ DEFAULT NULL,
  _user_agent TEXT DEFAULT NULL,
  _metadados JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (aceite_id UUID, protocolo TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_retirada public.retiradas%ROWTYPE;
  v_aceite_id UUID := gen_random_uuid();
  v_protocolo TEXT;
  v_termo_versao CONSTANT TEXT := 'EPI_RECEBIMENTO_V1';
  v_termo_texto CONSTANT TEXT := 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.';
  v_snapshot JSONB;
  v_snapshot_hash TEXT;
  v_headers JSONB := '{}'::jsonb;
  v_ip TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem registrar o aceite.';
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas r
  WHERE r.id = _retirada_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Retirada não encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_retirada.obra_id) THEN
    RAISE EXCEPTION 'Você não possui acesso à obra desta retirada.';
  END IF;

  IF v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    RAISE EXCEPTION 'Esta retirada não está disponível para aceite.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.aceites_epi a WHERE a.retirada_id = _retirada_id) THEN
    RAISE EXCEPTION 'Esta retirada já possui aceite registrado.';
  END IF;

  IF _assinatura_arquivo IS NULL OR _assinatura_arquivo = ''
     OR _assinatura_arquivo NOT LIKE ('retiradas/' || _retirada_id::text || '/%') THEN
    RAISE EXCEPTION 'Arquivo de assinatura inválido.';
  END IF;

  IF _assinatura_hash IS NULL OR length(_assinatura_hash) <> 64 THEN
    RAISE EXCEPTION 'Hash da assinatura inválido.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'aceites' AND o.name = _assinatura_arquivo
  ) THEN
    RAISE EXCEPTION 'A assinatura enviada não foi localizada.';
  END IF;

  SELECT jsonb_build_object(
    'retirada_id', r.id,
    'sigob_id', r.sigob_id,
    'origem', r.origem,
    'data_retirada', r.data_retirada,
    'obra', jsonb_build_object('id', o.id, 'nome', o.nome),
    'colaborador', jsonb_build_object(
      'id', c.id,
      're', c.re,
      'nome', c.nome,
      'funcao', c.funcao,
      'cc', c.cc
    ),
    'itens', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', ri.id,
          'codigo_item', ri.codigo_item,
          'descricao_item', ri.descricao_item,
          'quantidade', ri.quantidade,
          'unidade', ri.unidade
        ) ORDER BY ri.created_at, ri.id
      )
      FROM public.retirada_itens ri
      WHERE ri.retirada_id = r.id
    ), '[]'::jsonb),
    'termo_versao', v_termo_versao,
    'termo_texto', v_termo_texto
  ) INTO v_snapshot
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  WHERE r.id = _retirada_id;

  v_snapshot_hash := encode(digest(convert_to(v_snapshot::text, 'UTF8'), 'sha256'), 'hex');
  v_protocolo := 'ACE-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  BEGIN
    v_headers := COALESCE(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
  EXCEPTION WHEN OTHERS THEN
    v_headers := '{}'::jsonb;
  END;
  v_ip := NULLIF(trim(split_part(COALESCE(v_headers->>'x-forwarded-for', v_headers->>'cf-connecting-ip', ''), ',', 1)), '');

  INSERT INTO public.aceites_epi (
    id,
    retirada_id,
    protocolo,
    termo_versao,
    termo_texto,
    snapshot,
    snapshot_hash,
    assinatura_arquivo,
    assinatura_hash,
    confirmado_por,
    assinado_em_dispositivo,
    ip,
    user_agent,
    metadados
  ) VALUES (
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    _assinatura_arquivo,
    lower(_assinatura_hash),
    auth.uid(),
    _assinado_em_dispositivo,
    v_ip,
    _user_agent,
    COALESCE(_metadados, '{}'::jsonb)
  );

  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = _retirada_id;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    dados_adicionais
  ) VALUES (
    _retirada_id,
    v_aceite_id,
    'ACEITE_REGISTRADO',
    auth.uid(),
    jsonb_build_object(
      'protocolo', v_protocolo,
      'assinatura_hash', lower(_assinatura_hash),
      'snapshot_hash', v_snapshot_hash,
      'assinado_em_dispositivo', _assinado_em_dispositivo
    )
  );

  RETURN QUERY SELECT v_aceite_id, v_protocolo;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_aceite_epi(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_aceite_epi(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) TO authenticated;
