-- Etapa 5: invalidacao e substituicao de aceites.
-- O aceite original permanece imutavel. A correcao e registrada em estruturas
-- append-only e uma nova retirada pode ser criada como substituta.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Invalidation is a separate immutable fact. Never rewrite aceites_epi.
CREATE TABLE IF NOT EXISTS public.aceite_invalidacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aceite_id UUID NOT NULL UNIQUE REFERENCES public.aceites_epi(id) ON DELETE RESTRICT,
  motivo_codigo TEXT NOT NULL CHECK (
    motivo_codigo IN (
      'COLABORADOR_INCORRETO',
      'EPI_INCORRETO',
      'QUANTIDADE_INCORRETA',
      'RETIRADA_DUPLICADA',
      'ASSINATURA_INADEQUADA',
      'ERRO_OPERACIONAL',
      'OUTRO'
    )
  ),
  observacao TEXT NOT NULL CHECK (length(trim(observacao)) >= 10),
  invalidado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  invalidado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_aceite_invalidacoes_data
  ON public.aceite_invalidacoes(invalidado_em DESC);

ALTER TABLE public.aceite_invalidacoes ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.aceite_invalidacoes TO authenticated;
GRANT ALL ON public.aceite_invalidacoes TO service_role;
REVOKE INSERT, UPDATE, DELETE ON public.aceite_invalidacoes FROM authenticated, anon;

DROP POLICY IF EXISTS "aceite_invalidacoes_admin_select" ON public.aceite_invalidacoes;
CREATE POLICY "aceite_invalidacoes_admin_select"
ON public.aceite_invalidacoes FOR SELECT TO authenticated
USING (public.is_qsms_admin());

-- A replacement withdrawal points to the invalidated acceptance it corrects.
ALTER TABLE public.retiradas
  ADD COLUMN IF NOT EXISTS substitui_aceite_id UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'retiradas_substitui_aceite_id_fkey'
      AND conrelid = 'public.retiradas'::regclass
  ) THEN
    ALTER TABLE public.retiradas
      ADD CONSTRAINT retiradas_substitui_aceite_id_fkey
      FOREIGN KEY (substitui_aceite_id)
      REFERENCES public.aceites_epi(id)
      ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'retiradas_substitui_aceite_id_key'
      AND conrelid = 'public.retiradas'::regclass
  ) THEN
    ALTER TABLE public.retiradas
      ADD CONSTRAINT retiradas_substitui_aceite_id_key UNIQUE (substitui_aceite_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_retiradas_substitui_aceite
  ON public.retiradas(substitui_aceite_id)
  WHERE substitui_aceite_id IS NOT NULL;

-- Invalidation records are append-only.
CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_invalidacao_aceite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Invalidacoes de aceite sao historicas e nao podem ser alteradas ou excluidas.';
END;
$$;

DROP TRIGGER IF EXISTS aceite_invalidacoes_append_only ON public.aceite_invalidacoes;
CREATE TRIGGER aceite_invalidacoes_append_only
BEFORE UPDATE OR DELETE ON public.aceite_invalidacoes
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_invalidacao_aceite();

-- The relationship between replacement and original acceptance is also immutable.
CREATE OR REPLACE FUNCTION mcm_private.proteger_vinculo_substituicao_retirada()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.substitui_aceite_id IS DISTINCT FROM OLD.substitui_aceite_id THEN
    RAISE EXCEPTION 'O vinculo de substituicao da retirada e imutavel.';
  END IF;

  IF TG_OP = 'DELETE' AND OLD.substitui_aceite_id IS NOT NULL THEN
    RAISE EXCEPTION 'Retirada substituta nao pode ser excluida.';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retiradas_vinculo_substituicao_imutavel ON public.retiradas;
CREATE TRIGGER retiradas_vinculo_substituicao_imutavel
BEFORE UPDATE OR DELETE ON public.retiradas
FOR EACH ROW EXECUTE FUNCTION mcm_private.proteger_vinculo_substituicao_retirada();

-- QSMS/Admin invalidates an acceptance. The acceptance itself is untouched.
CREATE OR REPLACE FUNCTION public.invalidar_aceite_epi(
  _aceite_id UUID,
  _motivo_codigo TEXT,
  _observacao TEXT
)
RETURNS TABLE (
  invalidacao_id UUID,
  invalidado_em TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invalidacao_id UUID := gen_random_uuid();
  v_invalidado_em TIMESTAMPTZ := clock_timestamp();
  v_retirada_id UUID;
  v_protocolo TEXT;
  v_observacao TEXT := trim(COALESCE(_observacao, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas QSMS/Admin pode invalidar um aceite.';
  END IF;

  IF _motivo_codigo NOT IN (
    'COLABORADOR_INCORRETO',
    'EPI_INCORRETO',
    'QUANTIDADE_INCORRETA',
    'RETIRADA_DUPLICADA',
    'ASSINATURA_INADEQUADA',
    'ERRO_OPERACIONAL',
    'OUTRO'
  ) THEN
    RAISE EXCEPTION 'Motivo de invalidacao invalido.';
  END IF;

  IF length(v_observacao) < 10 THEN
    RAISE EXCEPTION 'Informe uma observacao com pelo menos 10 caracteres.';
  END IF;

  SELECT a.retirada_id, a.protocolo
  INTO v_retirada_id, v_protocolo
  FROM public.aceites_epi a
  WHERE a.id = _aceite_id;

  IF v_retirada_id IS NULL THEN
    RAISE EXCEPTION 'Aceite nao encontrado.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.aceite_invalidacoes i
    WHERE i.aceite_id = _aceite_id
  ) THEN
    RAISE EXCEPTION 'Este aceite ja foi invalidado.';
  END IF;

  INSERT INTO public.aceite_invalidacoes (
    id,
    aceite_id,
    motivo_codigo,
    observacao,
    invalidado_por,
    invalidado_em
  ) VALUES (
    v_invalidacao_id,
    _aceite_id,
    _motivo_codigo,
    v_observacao,
    auth.uid(),
    v_invalidado_em
  );

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  ) VALUES (
    v_retirada_id,
    _aceite_id,
    'ACEITE_INVALIDADO',
    auth.uid(),
    v_invalidado_em,
    jsonb_build_object(
      'invalidacao_id', v_invalidacao_id,
      'protocolo_aceite', v_protocolo,
      'motivo_codigo', _motivo_codigo,
      'observacao', v_observacao
    )
  );

  RETURN QUERY SELECT v_invalidacao_id, v_invalidado_em;
END;
$$;

REVOKE ALL ON FUNCTION public.invalidar_aceite_epi(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invalidar_aceite_epi(UUID, TEXT, TEXT) TO authenticated;

-- Creates a new pending withdrawal linked to the invalidated acceptance.
-- The original SIGOB identifier is never duplicated; provenance remains in the
-- invalidated acceptance and in the audit event.
CREATE OR REPLACE FUNCTION public.criar_retirada_substituta(
  _aceite_original_id UUID,
  _obra_id UUID,
  _colaborador_id UUID,
  _data_retirada TIMESTAMPTZ,
  _itens JSONB
)
RETURNS TABLE (retirada_id UUID)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_retirada_original public.retiradas%ROWTYPE;
  v_nova_retirada_id UUID := gen_random_uuid();
  v_item JSONB;
  v_descricao TEXT;
  v_quantidade NUMERIC;
  v_codigo TEXT;
  v_unidade TEXT;
  v_protocolo_original TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas QSMS/Admin pode criar retirada substituta.';
  END IF;

  SELECT r.*
  INTO v_retirada_original
  FROM public.aceites_epi a
  JOIN public.retiradas r ON r.id = a.retirada_id
  WHERE a.id = _aceite_original_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Aceite original nao encontrado.';
  END IF;

  SELECT a.protocolo
  INTO v_protocolo_original
  FROM public.aceites_epi a
  WHERE a.id = _aceite_original_id;

  IF NOT EXISTS (
    SELECT 1 FROM public.aceite_invalidacoes i
    WHERE i.aceite_id = _aceite_original_id
  ) THEN
    RAISE EXCEPTION 'Somente aceites invalidados podem gerar uma retirada substituta.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.substitui_aceite_id = _aceite_original_id
  ) THEN
    RAISE EXCEPTION 'Este aceite ja possui uma retirada substituta.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.obras o WHERE o.id = _obra_id AND o.ativo = true) THEN
    RAISE EXCEPTION 'Obra invalida ou inativa.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.colaboradores c
    WHERE c.id = _colaborador_id
      AND c.ativo = true
      AND (c.obra_id = _obra_id OR c.obra_id IS NULL)
  ) THEN
    RAISE EXCEPTION 'Colaborador invalido, inativo ou nao vinculado a obra selecionada.';
  END IF;

  IF _data_retirada IS NULL THEN
    RAISE EXCEPTION 'Informe a data e hora da retirada.';
  END IF;

  IF _itens IS NULL OR jsonb_typeof(_itens) <> 'array' OR jsonb_array_length(_itens) = 0 THEN
    RAISE EXCEPTION 'Informe ao menos um EPI para a retirada substituta.';
  END IF;

  -- Validate every item before creating any record.
  FOR v_item IN SELECT elem.value FROM jsonb_array_elements(_itens) AS elem(value)
  LOOP
    v_descricao := trim(COALESCE(v_item->>'descricao_item', ''));
    IF v_descricao = '' THEN
      RAISE EXCEPTION 'Todos os itens precisam de descricao.';
    END IF;

    IF jsonb_typeof(v_item->'quantidade') IS DISTINCT FROM 'number' THEN
      RAISE EXCEPTION 'Quantidade invalida para o item %.', v_descricao;
    END IF;

    v_quantidade := (v_item->>'quantidade')::NUMERIC;
    IF v_quantidade <= 0 THEN
      RAISE EXCEPTION 'A quantidade do item % deve ser maior que zero.', v_descricao;
    END IF;
  END LOOP;

  INSERT INTO public.retiradas (
    id,
    obra_id,
    colaborador_id,
    sigob_id,
    origem,
    data_retirada,
    status,
    criado_por,
    substitui_aceite_id
  ) VALUES (
    v_nova_retirada_id,
    _obra_id,
    _colaborador_id,
    NULL,
    v_retirada_original.origem,
    _data_retirada,
    'AGUARDANDO_ACEITE',
    auth.uid(),
    _aceite_original_id
  );

  FOR v_item IN SELECT elem.value FROM jsonb_array_elements(_itens) AS elem(value)
  LOOP
    v_codigo := NULLIF(trim(COALESCE(v_item->>'codigo_item', '')), '');
    v_descricao := trim(v_item->>'descricao_item');
    v_quantidade := (v_item->>'quantidade')::NUMERIC;
    v_unidade := NULLIF(trim(COALESCE(v_item->>'unidade', '')), '');

    INSERT INTO public.retirada_itens (
      retirada_id,
      codigo_item,
      descricao_item,
      quantidade,
      unidade
    ) VALUES (
      v_nova_retirada_id,
      v_codigo,
      v_descricao,
      v_quantidade,
      v_unidade
    );
  END LOOP;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    dados_adicionais
  ) VALUES (
    v_retirada_original.id,
    _aceite_original_id,
    'RETIRADA_SUBSTITUTA_CRIADA',
    auth.uid(),
    jsonb_build_object(
      'retirada_substituta_id', v_nova_retirada_id,
      'protocolo_aceite_original', v_protocolo_original,
      'sigob_id_original', v_retirada_original.sigob_id
    )
  );

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    dados_adicionais
  ) VALUES (
    v_nova_retirada_id,
    _aceite_original_id,
    'SUBSTITUICAO_DE_ACEITE',
    auth.uid(),
    jsonb_build_object(
      'aceite_original_id', _aceite_original_id,
      'protocolo_aceite_original', v_protocolo_original,
      'retirada_original_id', v_retirada_original.id
    )
  );

  RETURN QUERY SELECT v_nova_retirada_id;
END;
$$;

REVOKE ALL ON FUNCTION public.criar_retirada_substituta(UUID, UUID, UUID, TIMESTAMPTZ, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.criar_retirada_substituta(UUID, UUID, UUID, TIMESTAMPTZ, JSONB) TO authenticated;

-- Document emission from Stage 4 is preserved, but invalidated acceptances can no
-- longer be used in new documents.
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

  IF EXISTS (
    SELECT 1
    FROM public.aceite_invalidacoes i
    WHERE i.aceite_id = ANY(_aceite_ids)
  ) THEN
    RAISE EXCEPTION 'Documento nao pode ser emitido com aceite invalidado.';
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

-- Public QR verification keeps cryptographic integrity separate from current
-- validity. Historical documents remain intact, but receive an explicit warning
-- if any linked acceptance was later invalidated.
DROP FUNCTION IF EXISTS public.verificar_documento_epi_publico(TEXT);
CREATE FUNCTION public.verificar_documento_epi_publico(_protocolo TEXT)
RETURNS TABLE (
  encontrado BOOLEAN,
  protocolo TEXT,
  tipo TEXT,
  gerado_em TIMESTAMPTZ,
  hash_documento TEXT,
  integro BOOLEAN,
  status TEXT,
  aceites_invalidos INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_doc public.documentos_epi_emitidos%ROWTYPE;
  v_hash_atual TEXT;
  v_hmac_atual TEXT;
  v_integro BOOLEAN;
  v_invalidos INTEGER := 0;
BEGIN
  SELECT * INTO v_doc
  FROM public.documentos_epi_emitidos d
  WHERE d.protocolo = _protocolo;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, _protocolo, NULL::TEXT, NULL::TIMESTAMPTZ, NULL::TEXT, false, 'NAO_ENCONTRADO'::TEXT, 0;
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

  v_integro := (
    extensions.digest(convert_to(v_hash_atual, 'UTF8'), 'sha256') =
    extensions.digest(convert_to(lower(v_doc.hash_documento), 'UTF8'), 'sha256')
    AND
    extensions.digest(convert_to(v_hmac_atual, 'UTF8'), 'sha256') =
    extensions.digest(convert_to(lower(v_doc.integrity_hmac), 'UTF8'), 'sha256')
  );

  SELECT count(*)::INTEGER INTO v_invalidos
  FROM public.documento_epi_aceites da
  JOIN public.aceite_invalidacoes i ON i.aceite_id = da.aceite_id
  WHERE da.documento_id = v_doc.id;

  RETURN QUERY SELECT
    true,
    v_doc.protocolo,
    v_doc.tipo,
    v_doc.gerado_em,
    v_doc.hash_documento,
    v_integro,
    CASE
      WHEN NOT v_integro THEN 'DIVERGENCIA'
      WHEN v_invalidos > 0 THEN 'CONTEM_ACEITE_INVALIDADO'
      ELSE 'INTEGRO'
    END,
    v_invalidos;
END;
$$;

REVOKE ALL ON FUNCTION public.verificar_documento_epi_publico(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verificar_documento_epi_publico(TEXT) TO anon, authenticated;
