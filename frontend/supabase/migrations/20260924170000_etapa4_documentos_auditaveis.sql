-- Etapa 4: documentos derivados dos aceites auditaveis.
-- O PDF/impresso nao e a fonte primaria da evidencia. Cada emissao referencia
-- aceites imutaveis e recebe protocolo, hash e selo HMAC proprio.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.documentos_epi_emitidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('COMPROVANTE_ACEITE', 'FICHA_CONSOLIDADA')),
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  periodo_inicio DATE,
  periodo_fim DATE,
  conteudo JSONB NOT NULL,
  hash_documento TEXT NOT NULL CHECK (hash_documento ~ '^[0-9a-f]{64}$'),
  integrity_hmac TEXT NOT NULL CHECK (integrity_hmac ~ '^[0-9a-f]{64}$'),
  integrity_key_version INTEGER NOT NULL,
  gerado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  gerado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO'))
);

CREATE TABLE IF NOT EXISTS public.documento_epi_aceites (
  documento_id UUID NOT NULL REFERENCES public.documentos_epi_emitidos(id) ON DELETE RESTRICT,
  aceite_id UUID NOT NULL REFERENCES public.aceites_epi(id) ON DELETE RESTRICT,
  PRIMARY KEY (documento_id, aceite_id)
);

CREATE INDEX IF NOT EXISTS idx_documentos_epi_colaborador_data
  ON public.documentos_epi_emitidos(colaborador_id, gerado_em DESC);
CREATE INDEX IF NOT EXISTS idx_documentos_epi_protocolo
  ON public.documentos_epi_emitidos(protocolo);
CREATE INDEX IF NOT EXISTS idx_documento_epi_aceites_aceite
  ON public.documento_epi_aceites(aceite_id);

ALTER TABLE public.documentos_epi_emitidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documento_epi_aceites ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.documentos_epi_emitidos TO authenticated;
GRANT SELECT ON public.documento_epi_aceites TO authenticated;
GRANT ALL ON public.documentos_epi_emitidos, public.documento_epi_aceites TO service_role;

REVOKE INSERT, UPDATE, DELETE ON public.documentos_epi_emitidos FROM authenticated, anon;
REVOKE INSERT, UPDATE, DELETE ON public.documento_epi_aceites FROM authenticated, anon;

DROP POLICY IF EXISTS "documentos_epi_admin_select" ON public.documentos_epi_emitidos;
CREATE POLICY "documentos_epi_admin_select"
ON public.documentos_epi_emitidos FOR SELECT TO authenticated
USING (public.is_qsms_admin());

DROP POLICY IF EXISTS "documento_epi_aceites_admin_select" ON public.documento_epi_aceites;
CREATE POLICY "documento_epi_aceites_admin_select"
ON public.documento_epi_aceites FOR SELECT TO authenticated
USING (public.is_qsms_admin());

-- As emissoes sao historicas e nao podem ser reescritas ou apagadas pelo fluxo normal.
CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_documento_epi()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Documento emitido e imutavel. Gere uma nova emissao caso seja necessario atualizar a apresentacao.';
END;
$$;

DROP TRIGGER IF EXISTS documentos_epi_imutaveis ON public.documentos_epi_emitidos;
CREATE TRIGGER documentos_epi_imutaveis
BEFORE UPDATE OR DELETE ON public.documentos_epi_emitidos
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_documento_epi();

DROP TRIGGER IF EXISTS documento_epi_aceites_imutaveis ON public.documento_epi_aceites;
CREATE TRIGGER documento_epi_aceites_imutaveis
BEFORE UPDATE OR DELETE ON public.documento_epi_aceites
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_documento_epi();

CREATE OR REPLACE FUNCTION mcm_private.calcular_selo_documento_epi(
  _id UUID,
  _protocolo TEXT,
  _tipo TEXT,
  _colaborador_id UUID,
  _periodo_inicio DATE,
  _periodo_fim DATE,
  _conteudo JSONB,
  _hash_documento TEXT,
  _gerado_por UUID,
  _gerado_em TIMESTAMPTZ,
  _key_version INTEGER
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = mcm_private, public, extensions
AS $$
DECLARE
  v_secret BYTEA;
  v_payload JSONB;
BEGIN
  SELECT segredo INTO v_secret
  FROM mcm_private.integrity_keys
  WHERE version = _key_version;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Chave de integridade indisponivel.';
  END IF;

  v_payload := jsonb_build_object(
    'payload_version', 'DOC_EPI_HMAC_V1',
    'key_version', _key_version,
    'id', _id,
    'protocolo', _protocolo,
    'tipo', _tipo,
    'colaborador_id', _colaborador_id,
    'periodo_inicio', _periodo_inicio,
    'periodo_fim', _periodo_fim,
    'conteudo', _conteudo,
    'hash_documento', lower(_hash_documento),
    'gerado_por', _gerado_por,
    'gerado_em', to_char(_gerado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
  );

  RETURN encode(
    extensions.hmac(convert_to(v_payload::text, 'UTF8'), v_secret, 'sha256'),
    'hex'
  );
END;
$$;

REVOKE ALL ON FUNCTION mcm_private.calcular_selo_documento_epi(
  UUID, TEXT, TEXT, UUID, DATE, DATE, JSONB, TEXT, UUID, TIMESTAMPTZ, INTEGER
) FROM PUBLIC, anon, authenticated;

-- Emite um documento derivado. O conteudo congelado contem somente dados vindos
-- dos aceites selecionados, que ja sao imutaveis e possuem selo proprio.
CREATE OR REPLACE FUNCTION public.emitir_documento_epi(
  _tipo TEXT,
  _aceite_ids UUID[],
  _periodo_inicio DATE DEFAULT NULL,
  _periodo_fim DATE DEFAULT NULL
)
RETURNS TABLE (
  documento_id UUID,
  protocolo TEXT,
  hash_documento TEXT,
  gerado_em TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_documento_id UUID := gen_random_uuid();
  v_protocolo TEXT;
  v_gerado_em TIMESTAMPTZ := clock_timestamp();
  v_gerado_por UUID := auth.uid();
  v_colaborador_id UUID;
  v_total_ids BIGINT;
  v_total_encontrados BIGINT;
  v_total_colaboradores BIGINT;
  v_conteudo JSONB;
  v_hash TEXT;
  v_hmac TEXT;
  v_key_version INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas QSMS/Admin pode emitir documentos.';
  END IF;

  IF _tipo NOT IN ('COMPROVANTE_ACEITE', 'FICHA_CONSOLIDADA') THEN
    RAISE EXCEPTION 'Tipo de documento invalido.';
  END IF;

  IF _aceite_ids IS NULL OR COALESCE(array_length(_aceite_ids, 1), 0) = 0 THEN
    RAISE EXCEPTION 'Selecione ao menos um aceite.';
  END IF;

  IF _periodo_inicio IS NOT NULL AND _periodo_fim IS NOT NULL AND _periodo_inicio > _periodo_fim THEN
    RAISE EXCEPTION 'Periodo invalido.';
  END IF;

  SELECT count(*) INTO v_total_ids
  FROM (SELECT DISTINCT unnest(_aceite_ids) AS id) x;

  SELECT count(*), count(DISTINCT r.colaborador_id), min(r.colaborador_id::text)::uuid
  INTO v_total_encontrados, v_total_colaboradores, v_colaborador_id
  FROM public.aceites_epi a
  JOIN public.retiradas r ON r.id = a.retirada_id
  WHERE a.id = ANY(_aceite_ids);

  IF v_total_encontrados <> v_total_ids THEN
    RAISE EXCEPTION 'Um ou mais aceites nao foram encontrados.';
  END IF;

  IF v_total_colaboradores <> 1 OR v_colaborador_id IS NULL THEN
    RAISE EXCEPTION 'Todos os aceites do documento devem pertencer ao mesmo colaborador.';
  END IF;

  IF _tipo = 'COMPROVANTE_ACEITE' AND v_total_ids <> 1 THEN
    RAISE EXCEPTION 'O comprovante individual deve conter exatamente um aceite.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_key_version IS NULL THEN
    RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.';
  END IF;

  v_protocolo := 'DOC-' || to_char(v_gerado_em, 'YYYYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 20));

  SELECT jsonb_build_object(
    'schema_version', 'DOC_EPI_V1',
    'documento_id', v_documento_id,
    'protocolo', v_protocolo,
    'tipo', _tipo,
    'colaborador_id', v_colaborador_id,
    'periodo_inicio', _periodo_inicio,
    'periodo_fim', _periodo_fim,
    'gerado_em', v_gerado_em,
    'gerado_por', v_gerado_por,
    'aceites', jsonb_agg(
      jsonb_build_object(
        'id', a.id,
        'protocolo', a.protocolo,
        'termo_versao', a.termo_versao,
        'termo_texto', a.termo_texto,
        'snapshot', a.snapshot,
        'snapshot_hash', a.snapshot_hash,
        'assinatura_arquivo', a.assinatura_arquivo,
        'assinatura_hash', a.assinatura_hash,
        'registrado_em_servidor', a.registrado_em_servidor,
        'assinado_em_dispositivo', a.assinado_em_dispositivo,
        'integrity_hmac', a.integrity_hmac,
        'integrity_payload_version', a.integrity_payload_version,
        'selado_em', a.selado_em,
        'selado_origem', a.selado_origem
      ) ORDER BY a.registrado_em_servidor, a.id
    )
  ) INTO v_conteudo
  FROM public.aceites_epi a
  WHERE a.id = ANY(_aceite_ids);

  v_hash := encode(
    extensions.digest(convert_to(v_conteudo::text, 'UTF8'), 'sha256'),
    'hex'
  );

  v_hmac := mcm_private.calcular_selo_documento_epi(
    v_documento_id,
    v_protocolo,
    _tipo,
    v_colaborador_id,
    _periodo_inicio,
    _periodo_fim,
    v_conteudo,
    v_hash,
    v_gerado_por,
    v_gerado_em,
    v_key_version
  );

  INSERT INTO public.documentos_epi_emitidos (
    id,
    protocolo,
    tipo,
    colaborador_id,
    periodo_inicio,
    periodo_fim,
    conteudo,
    hash_documento,
    integrity_hmac,
    integrity_key_version,
    gerado_por,
    gerado_em
  ) VALUES (
    v_documento_id,
    v_protocolo,
    _tipo,
    v_colaborador_id,
    _periodo_inicio,
    _periodo_fim,
    v_conteudo,
    v_hash,
    v_hmac,
    v_key_version,
    v_gerado_por,
    v_gerado_em
  );

  INSERT INTO public.documento_epi_aceites (documento_id, aceite_id)
  SELECT v_documento_id, x.id
  FROM (SELECT DISTINCT unnest(_aceite_ids) AS id) x;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  )
  SELECT
    a.retirada_id,
    a.id,
    CASE WHEN _tipo = 'COMPROVANTE_ACEITE' THEN 'COMPROVANTE_GERADO' ELSE 'FICHA_CONSOLIDADA_GERADA' END,
    v_gerado_por,
    v_gerado_em,
    jsonb_build_object(
      'documento_id', v_documento_id,
      'protocolo_documento', v_protocolo,
      'hash_documento', v_hash,
      'periodo_inicio', _periodo_inicio,
      'periodo_fim', _periodo_fim
    )
  FROM public.aceites_epi a
  WHERE a.id = ANY(_aceite_ids);

  RETURN QUERY SELECT v_documento_id, v_protocolo, v_hash, v_gerado_em;
END;
$$;

REVOKE ALL ON FUNCTION public.emitir_documento_epi(TEXT, UUID[], DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.emitir_documento_epi(TEXT, UUID[], DATE, DATE) TO authenticated;

-- Verificacao publica e minimalista para o QR. Nao retorna nome, RE, obra,
-- itens, assinatura ou qualquer outro dado pessoal.
CREATE OR REPLACE FUNCTION public.verificar_documento_epi_publico(_protocolo TEXT)
RETURNS TABLE (
  encontrado BOOLEAN,
  protocolo TEXT,
  tipo TEXT,
  gerado_em TIMESTAMPTZ,
  hash_documento TEXT,
  integro BOOLEAN,
  status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_doc public.documentos_epi_emitidos%ROWTYPE;
  v_hash_atual TEXT;
  v_hmac_atual TEXT;
BEGIN
  SELECT * INTO v_doc
  FROM public.documentos_epi_emitidos d
  WHERE d.protocolo = _protocolo;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, _protocolo, NULL::TEXT, NULL::TIMESTAMPTZ, NULL::TEXT, false, 'NAO_ENCONTRADO'::TEXT;
    RETURN;
  END IF;

  v_hash_atual := encode(
    extensions.digest(convert_to(v_doc.conteudo::text, 'UTF8'), 'sha256'),
    'hex'
  );

  v_hmac_atual := mcm_private.calcular_selo_documento_epi(
    v_doc.id,
    v_doc.protocolo,
    v_doc.tipo,
    v_doc.colaborador_id,
    v_doc.periodo_inicio,
    v_doc.periodo_fim,
    v_doc.conteudo,
    v_doc.hash_documento,
    v_doc.gerado_por,
    v_doc.gerado_em,
    v_doc.integrity_key_version
  );

  RETURN QUERY SELECT
    true,
    v_doc.protocolo,
    v_doc.tipo,
    v_doc.gerado_em,
    v_doc.hash_documento,
    (
      extensions.digest(convert_to(v_hash_atual, 'UTF8'), 'sha256') =
      extensions.digest(convert_to(lower(v_doc.hash_documento), 'UTF8'), 'sha256')
      AND
      extensions.digest(convert_to(v_hmac_atual, 'UTF8'), 'sha256') =
      extensions.digest(convert_to(lower(v_doc.integrity_hmac), 'UTF8'), 'sha256')
    ),
    CASE
      WHEN v_hash_atual = lower(v_doc.hash_documento) AND v_hmac_atual = lower(v_doc.integrity_hmac)
        THEN 'INTEGRO'
      ELSE 'DIVERGENCIA'
    END;
END;
$$;

REVOKE ALL ON FUNCTION public.verificar_documento_epi_publico(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verificar_documento_epi_publico(TEXT) TO anon, authenticated;
