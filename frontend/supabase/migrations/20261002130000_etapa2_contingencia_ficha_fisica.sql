-- Etapa 2 - contingencia fisica auditavel.
-- O fluxo de contingencia passa a ser exclusivo do Almoxarife e exige a ficha fisica
-- assinada (PDF/JPG/PNG) antes de concluir o registro. A retirada entra normalmente
-- no historico, periodicidade e documentos, sem simular biometria/aceite eletronico.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.pode_registrar_contingencia(_obra_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.usuarios_obras uo ON uo.usuario_id = p.id
    WHERE p.id = auth.uid()
      AND p.perfil::text = 'ALMOXARIFE'
      AND p.ativo = true
      AND uo.obra_id = _obra_id
  );
$$;

REVOKE ALL ON FUNCTION public.pode_registrar_contingencia(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_registrar_contingencia(UUID) TO authenticated;

CREATE TABLE IF NOT EXISTS public.contingencia_documentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitacao_id UUID NOT NULL UNIQUE REFERENCES public.solicitacoes_epi(id) ON DELETE RESTRICT,
  retirada_id UUID NOT NULL UNIQUE REFERENCES public.retiradas(id) ON DELETE RESTRICT,
  arquivo_path TEXT NOT NULL UNIQUE,
  arquivo_nome TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  tamanho_bytes BIGINT NOT NULL CHECK (tamanho_bytes > 0 AND tamanho_bytes <= 10485760),
  arquivo_sha256 TEXT NOT NULL CHECK (arquivo_sha256 ~ '^[0-9a-f]{64}$'),
  tipo_evidencia TEXT NOT NULL DEFAULT 'FICHA_FISICA_ASSINADA'
    CHECK (tipo_evidencia = 'FICHA_FISICA_ASSINADA'),
  anexado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  anexado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.contingencia_documentos IS
  'Evidencia primaria de uma retirada em contingencia: ficha fisica assinada e anexada pelo Almoxarife.';
COMMENT ON COLUMN public.contingencia_documentos.arquivo_sha256 IS
  'SHA-256 calculado no navegador antes do upload, congelado junto ao registro da contingencia.';

CREATE INDEX IF NOT EXISTS idx_contingencia_documentos_retirada
  ON public.contingencia_documentos(retirada_id);
CREATE INDEX IF NOT EXISTS idx_contingencia_documentos_solicitacao
  ON public.contingencia_documentos(solicitacao_id);

ALTER TABLE public.contingencia_documentos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.contingencia_documentos TO authenticated;
GRANT ALL ON public.contingencia_documentos TO service_role;
REVOKE INSERT, UPDATE, DELETE ON public.contingencia_documentos FROM authenticated, anon;

DROP POLICY IF EXISTS "contingencia_documentos_select" ON public.contingencia_documentos;
CREATE POLICY "contingencia_documentos_select"
ON public.contingencia_documentos FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.retiradas r
    WHERE r.id = retirada_id
      AND public.tem_acesso_obra(r.obra_id)
  )
);

CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_contingencia_documento()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'A ficha fisica anexada a uma contingencia e imutavel. Registre uma correcao auditavel em vez de substituir a evidencia.';
END;
$$;

DROP TRIGGER IF EXISTS contingencia_documentos_imutaveis ON public.contingencia_documentos;
CREATE TRIGGER contingencia_documentos_imutaveis
BEFORE UPDATE OR DELETE ON public.contingencia_documentos
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_contingencia_documento();

-- Bucket privado. O upload ocorre primeiro em uma pasta da ficha do usuario.
-- A RPC abaixo somente conclui a contingencia se esse objeto existir.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'contingencias',
  'contingencias',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "contingencias_bucket_insert" ON storage.objects;
CREATE POLICY "contingencias_bucket_insert"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'contingencias'
  AND (storage.foldername(name))[1] = 'fichas'
  AND (storage.foldername(name))[2] = auth.uid()::text
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  )
);

DROP POLICY IF EXISTS "contingencias_bucket_select" ON storage.objects;
CREATE POLICY "contingencias_bucket_select"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'contingencias'
  AND EXISTS (
    SELECT 1
    FROM public.contingencia_documentos cd
    JOIN public.retiradas r ON r.id = cd.retirada_id
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE cd.arquivo_path = name
      AND (
        public.is_qsms_admin()
        OR (
          p.perfil::text = 'ALMOXARIFE'
          AND p.ativo = true
          AND public.tem_acesso_obra(r.obra_id)
        )
      )
  )
);

DROP POLICY IF EXISTS "contingencias_bucket_delete_nao referenciado" ON storage.objects;
CREATE POLICY "contingencias_bucket_delete_nao referenciado"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'contingencias'
  AND (storage.foldername(name))[1] = 'fichas'
  AND (storage.foldername(name))[2] = auth.uid()::text
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.contingencia_documentos cd WHERE cd.arquivo_path = name
  )
);

-- Substitui a RPC antiga. A contingencia somente e criada quando a ficha fisica
-- ja foi enviada ao bucket privado e teve seus metadados/hash informados.
DROP FUNCTION IF EXISTS public.registrar_contingencia_epi(UUID, TIMESTAMPTZ, JSONB, TEXT, UUID);
DROP FUNCTION IF EXISTS public.registrar_contingencia_epi(UUID, TIMESTAMPTZ, TEXT, JSONB, TEXT, UUID);

CREATE OR REPLACE FUNCTION public.registrar_contingencia_epi(
  _colaborador_id UUID,
  _data_retirada TIMESTAMPTZ,
  _itens JSONB,
  _arquivo_path TEXT,
  _arquivo_nome TEXT,
  _arquivo_mime TEXT,
  _arquivo_tamanho BIGINT,
  _arquivo_sha256 TEXT,
  _observacao TEXT DEFAULT NULL,
  _client_token UUID DEFAULT NULL
)
RETURNS TABLE (
  solicitacao_id UUID,
  numero BIGINT,
  codigo_contingencia TEXT,
  retirada_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private, storage
AS $$
DECLARE
  v_colaborador public.colaboradores%ROWTYPE;
  v_s_id UUID;
  v_numero BIGINT;
  v_codigo_contingencia TEXT;
  v_r_id UUID;
  v_tipo_existente TEXT;
  v_item JSONB;
  v_codigo TEXT;
  v_qtd NUMERIC;
  v_motivo TEXT;
  v_item_obs TEXT;
  v_descricao_sigob TEXT;
  v_ca TEXT;
  v_descricao_catalogo TEXT;
  v_ca_catalogo TEXT;
  v_epi public.epi_periodicidades%ROWTYPE;
  v_avaliacao RECORD;
  v_prefixo TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Somente o Almoxarife pode registrar uma contingencia.';
  END IF;

  IF _data_retirada IS NULL OR _data_retirada > now() + interval '5 minutes' THEN
    RAISE EXCEPTION 'Informe a data/hora real da retirada.';
  END IF;

  IF _client_token IS NULL THEN
    RAISE EXCEPTION 'Identificador do registro de contingencia ausente.';
  END IF;

  -- Idempotencia: se o navegador repetir a requisicao apos uma perda de resposta,
  -- devolve o registro ja concluido sem criar uma segunda retirada.
  SELECT s.id, s.numero, s.retirada_id, s.tipo
  INTO v_s_id, v_numero, v_r_id, v_tipo_existente
  FROM public.solicitacoes_epi s
  WHERE s.client_token = _client_token;

  IF FOUND THEN
    IF v_tipo_existente IS DISTINCT FROM 'CONTINGENCIA' THEN
      RAISE EXCEPTION 'Identificador ja utilizado por outro tipo de solicitacao.';
    END IF;
    v_codigo_contingencia := 'CONT-' || lpad(v_numero::text, 6, '0');
    RETURN QUERY SELECT v_s_id, v_numero, v_codigo_contingencia, v_r_id;
    RETURN;
  END IF;

  IF _arquivo_mime NOT IN ('application/pdf', 'image/jpeg', 'image/png') THEN
    RAISE EXCEPTION 'A ficha deve ser PDF, JPG ou PNG.';
  END IF;
  IF _arquivo_tamanho IS NULL OR _arquivo_tamanho <= 0 OR _arquivo_tamanho > 10485760 THEN
    RAISE EXCEPTION 'O arquivo da ficha deve ter no maximo 10 MB.';
  END IF;
  IF lower(COALESCE(_arquivo_sha256, '')) !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Hash da ficha fisica invalido.';
  END IF;
  IF NULLIF(btrim(COALESCE(_arquivo_nome, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Nome do arquivo da ficha ausente.';
  END IF;

  v_prefixo := 'fichas/' || auth.uid()::text || '/' || _client_token::text || '/';
  IF _arquivo_path IS NULL OR position(v_prefixo IN _arquivo_path) <> 1 THEN
    RAISE EXCEPTION 'Caminho do anexo de contingencia invalido.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'contingencias' AND o.name = _arquivo_path
  ) THEN
    RAISE EXCEPTION 'A ficha fisica ainda nao foi enviada ao armazenamento.';
  END IF;

  SELECT * INTO v_colaborador
  FROM public.colaboradores
  WHERE id = _colaborador_id AND ativo = true;

  IF NOT FOUND OR v_colaborador.obra_id IS NULL THEN
    RAISE EXCEPTION 'Colaborador ativo com obra definida nao encontrado.';
  END IF;
  IF NOT public.pode_registrar_contingencia(v_colaborador.obra_id) THEN
    RAISE EXCEPTION 'Almoxarife sem acesso a obra deste colaborador.';
  END IF;
  IF jsonb_typeof(_itens) <> 'array' OR jsonb_array_length(_itens) = 0 THEN
    RAISE EXCEPTION 'Inclua pelo menos um EPI.';
  END IF;

  INSERT INTO public.solicitacoes_epi (
    client_token, obra_id, colaborador_id, tipo, status, observacao,
    data_contingencia, criado_por, atendido_por, criado_em, atualizado_em, atendido_em
  ) VALUES (
    _client_token, v_colaborador.obra_id, v_colaborador.id, 'CONTINGENCIA', 'CONCLUIDA',
    NULLIF(btrim(_observacao), ''), _data_retirada,
    auth.uid(), auth.uid(), now(), now(), now()
  )
  RETURNING id, solicitacoes_epi.numero INTO v_s_id, v_numero;

  v_codigo_contingencia := 'CONT-' || lpad(v_numero::text, 6, '0');

  -- A retirada nasce aberta somente para permitir gravar os itens e seus controles.
  INSERT INTO public.retiradas (
    obra_id, colaborador_id, origem, data_retirada, status, criado_por, solicitacao_id
  ) VALUES (
    v_colaborador.obra_id, v_colaborador.id, 'CONTINGENCIA', _data_retirada,
    'AGUARDANDO_ACEITE', auth.uid(), v_s_id
  ) RETURNING id INTO v_r_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(_itens)
  LOOP
    v_codigo := btrim(COALESCE(v_item->>'codigo_item', ''));
    v_qtd := COALESCE(NULLIF(v_item->>'quantidade', '')::NUMERIC, 0);
    v_motivo := COALESCE(v_item->>'motivo', '');
    v_item_obs := NULLIF(btrim(COALESCE(v_item->>'observacao', '')), '');
    v_descricao_sigob := NULLIF(btrim(COALESCE(v_item->>'descricao_item', '')), '');
    v_ca := NULLIF(btrim(COALESCE(v_item->>'ca', '')), '');

    IF v_codigo = '' OR v_qtd <= 0 THEN RAISE EXCEPTION 'Item de contingencia invalido.'; END IF;
    IF v_motivo NOT IN ('PRIMEIRA_ENTREGA','DESGASTE_NATURAL','DANIFICADO','PERDA','CONTAMINACAO','TROCA_FUNCAO_ATIVIDADE','OUTRO') THEN
      RAISE EXCEPTION 'Motivo de retirada invalido.';
    END IF;

    SELECT * INTO v_epi
    FROM public.epi_periodicidades
    WHERE codigo_item = v_codigo AND ativo = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na matriz de periodicidade.', v_codigo; END IF;

    SELECT NULLIF(btrim(c.descricao_item), ''), NULLIF(btrim(c.ca), '')
    INTO v_descricao_catalogo, v_ca_catalogo
    FROM public.catalogo_epi_sigob c
    WHERE c.codigo_item = v_codigo AND c.ativo = true;

    v_descricao_sigob := COALESCE(v_descricao_catalogo, v_descricao_sigob);
    v_ca := COALESCE(v_ca_catalogo, v_ca);

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(
      v_colaborador.id, v_colaborador.obra_id, v_codigo, _data_retirada
    );

    INSERT INTO public.solicitacao_epi_itens (
      solicitacao_id, codigo_item, descricao_item, ca, quantidade, unidade, motivo, observacao,
      prazo_status, severidade_aplicada, periodicidade_dias, retirada_anterior_em,
      retirada_permitida_em, dias_antecipacao
    ) VALUES (
      v_s_id, v_codigo, COALESCE(v_descricao_sigob, v_epi.descricao_item), v_ca, v_qtd, 'UN', v_motivo, v_item_obs,
      v_avaliacao.prazo_status, v_avaliacao.severidade_aplicada, v_avaliacao.periodicidade_dias,
      v_avaliacao.retirada_anterior_em, v_avaliacao.retirada_permitida_em, v_avaliacao.dias_antecipacao
    );

    INSERT INTO public.retirada_itens (
      retirada_id, codigo_item, descricao_item, ca, quantidade, unidade
    ) VALUES (
      v_r_id, v_codigo, COALESCE(v_descricao_sigob, v_epi.descricao_item), v_ca, v_qtd, 'UN'
    );
  END LOOP;

  INSERT INTO public.contingencia_documentos (
    solicitacao_id, retirada_id, arquivo_path, arquivo_nome, mime_type,
    tamanho_bytes, arquivo_sha256, anexado_por, anexado_em
  ) VALUES (
    v_s_id, v_r_id, _arquivo_path, btrim(_arquivo_nome), _arquivo_mime,
    _arquivo_tamanho, lower(_arquivo_sha256), auth.uid(), now()
  );

  UPDATE public.solicitacoes_epi
  SET retirada_id = v_r_id
  WHERE id = v_s_id;

  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = v_r_id;

  INSERT INTO public.eventos_aceite (
    retirada_id, tipo_evento, usuario_id, dados_adicionais
  ) VALUES (
    v_r_id,
    'CONTINGENCIA_FICHA_FISICA_REGISTRADA',
    auth.uid(),
    jsonb_build_object(
      'solicitacao_id', v_s_id,
      'numero', v_numero,
      'codigo_contingencia', v_codigo_contingencia,
      'data_retirada_informada', _data_retirada,
      'registrado_no_sistema_em', now(),
      'metodo_confirmacao', 'ASSINATURA_FISICA',
      'arquivo_nome', btrim(_arquivo_nome),
      'arquivo_mime', _arquivo_mime,
      'arquivo_tamanho', _arquivo_tamanho,
      'arquivo_sha256', lower(_arquivo_sha256),
      'sem_biometria', true
    )
  );

  RETURN QUERY SELECT v_s_id, v_numero, v_codigo_contingencia, v_r_id;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_contingencia_epi(
  UUID, TIMESTAMPTZ, JSONB, TEXT, TEXT, TEXT, BIGINT, TEXT, TEXT, UUID
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_contingencia_epi(
  UUID, TIMESTAMPTZ, JSONB, TEXT, TEXT, TEXT, BIGINT, TEXT, TEXT, UUID
) TO authenticated;

-- Relacao historica entre documentos emitidos e todas as retiradas que compoem a emissao.
-- Mantemos documento_epi_aceites para compatibilidade com documentos antigos.
CREATE TABLE IF NOT EXISTS public.documento_epi_retiradas (
  documento_id UUID NOT NULL REFERENCES public.documentos_epi_emitidos(id) ON DELETE RESTRICT,
  retirada_id UUID NOT NULL REFERENCES public.retiradas(id) ON DELETE RESTRICT,
  PRIMARY KEY (documento_id, retirada_id)
);

ALTER TABLE public.documento_epi_retiradas ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.documento_epi_retiradas TO authenticated;
GRANT ALL ON public.documento_epi_retiradas TO service_role;
REVOKE INSERT, UPDATE, DELETE ON public.documento_epi_retiradas FROM authenticated, anon;

DROP POLICY IF EXISTS "documento_epi_retiradas_admin_select" ON public.documento_epi_retiradas;
CREATE POLICY "documento_epi_retiradas_admin_select"
ON public.documento_epi_retiradas FOR SELECT TO authenticated
USING (public.is_qsms_admin());

DROP TRIGGER IF EXISTS documento_epi_retiradas_imutaveis ON public.documento_epi_retiradas;
CREATE TRIGGER documento_epi_retiradas_imutaveis
BEFORE UPDATE OR DELETE ON public.documento_epi_retiradas
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_documento_epi();

-- Emissao V2: seleciona retiradas, nao apenas aceites. Dessa forma uma contingencia
-- com ficha fisica assinada entra na ficha consolidada e tambem gera comprovante.
CREATE OR REPLACE FUNCTION public.emitir_documento_epi_retiradas(
  _tipo TEXT,
  _retirada_ids UUID[],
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
  v_invalidos BIGINT;
  v_conteudo JSONB;
  v_hash TEXT;
  v_hmac TEXT;
  v_key_version INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;
  IF NOT public.is_qsms_admin() THEN RAISE EXCEPTION 'Apenas SMS/Admin pode emitir documentos.'; END IF;
  IF _tipo NOT IN ('COMPROVANTE_ACEITE', 'FICHA_CONSOLIDADA') THEN RAISE EXCEPTION 'Tipo de documento invalido.'; END IF;
  IF _retirada_ids IS NULL OR COALESCE(array_length(_retirada_ids, 1), 0) = 0 THEN
    RAISE EXCEPTION 'Selecione ao menos uma retirada com evidencia.';
  END IF;
  IF _periodo_inicio IS NOT NULL AND _periodo_fim IS NOT NULL AND _periodo_inicio > _periodo_fim THEN
    RAISE EXCEPTION 'Periodo invalido.';
  END IF;

  SELECT count(*) INTO v_total_ids
  FROM (SELECT DISTINCT unnest(_retirada_ids) AS id) x;

  SELECT count(*), count(DISTINCT r.colaborador_id), min(r.colaborador_id::text)::uuid
  INTO v_total_encontrados, v_total_colaboradores, v_colaborador_id
  FROM public.retiradas r
  WHERE r.id = ANY(_retirada_ids);

  IF v_total_encontrados <> v_total_ids THEN RAISE EXCEPTION 'Uma ou mais retiradas nao foram encontradas.'; END IF;
  IF v_total_colaboradores <> 1 OR v_colaborador_id IS NULL THEN
    RAISE EXCEPTION 'Todas as retiradas do documento devem pertencer ao mesmo colaborador.';
  END IF;
  IF _tipo = 'COMPROVANTE_ACEITE' AND v_total_ids <> 1 THEN
    RAISE EXCEPTION 'O comprovante individual deve conter exatamente uma retirada.';
  END IF;

  SELECT count(*) INTO v_invalidos
  FROM public.retiradas r
  LEFT JOIN public.aceites_epi a ON a.retirada_id = r.id
  LEFT JOIN public.aceite_invalidacoes ai ON ai.aceite_id = a.id
  LEFT JOIN public.contingencia_documentos cd ON cd.retirada_id = r.id
  WHERE r.id = ANY(_retirada_ids)
    AND (
      r.status <> 'CONCLUIDA'
      OR (r.origem::text = 'CONTINGENCIA' AND cd.id IS NULL)
      OR (r.origem::text <> 'CONTINGENCIA' AND (a.id IS NULL OR ai.id IS NOT NULL))
    );

  IF v_invalidos > 0 THEN
    RAISE EXCEPTION 'Uma ou mais retiradas nao possuem evidencia valida para emissao.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;
  IF v_key_version IS NULL THEN RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.'; END IF;

  v_protocolo := 'DOC-' || to_char(v_gerado_em, 'YYYYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 20));

  WITH evidencias AS (
    SELECT
      r.id AS retirada_id,
      r.data_retirada,
      CASE
        WHEN r.origem::text = 'CONTINGENCIA' THEN jsonb_build_object(
          'id', cd.id,
          'tipo_evidencia', 'FICHA_FISICA',
          'metodo_confirmacao', 'ASSINATURA_FISICA',
          'protocolo', 'CONT-' || lpad(s.numero::text, 6, '0'),
          'termo_versao', 'CONTINGENCIA_FISICA_V1',
          'termo_texto', 'Recebimento registrado em contingencia. A confirmacao ocorreu por assinatura manual na ficha fisica anexada ao registro.',
          'snapshot', mcm_private.montar_snapshot_retirada(r.id),
          'snapshot_hash', encode(extensions.digest(convert_to(mcm_private.montar_snapshot_retirada(r.id)::text, 'UTF8'), 'sha256'), 'hex'),
          'arquivo_bucket', 'contingencias',
          'arquivo_path', cd.arquivo_path,
          'arquivo_nome', cd.arquivo_nome,
          'arquivo_mime', cd.mime_type,
          'arquivo_hash', cd.arquivo_sha256,
          'registrado_em_servidor', cd.anexado_em,
          'confirmado_em', r.data_retirada,
          'integrity_hmac', NULL,
          'integrity_payload_version', 'CONTINGENCIA_FISICA_V1',
          'selado_em', cd.anexado_em,
          'selado_origem', 'FICHA_FISICA'
        )
        ELSE jsonb_build_object(
          'id', a.id,
          'tipo_evidencia', 'ACEITE_ELETRONICO',
          'metodo_confirmacao', COALESCE(a.metadados->>'metodo_confirmacao', 'BIOMETRIA_FACIAL'),
          'protocolo', a.protocolo,
          'termo_versao', a.termo_versao,
          'termo_texto', a.termo_texto,
          'snapshot', a.snapshot,
          'snapshot_hash', a.snapshot_hash,
          'arquivo_bucket', CASE WHEN a.assinatura_arquivo IS NULL THEN NULL ELSE 'aceites' END,
          'arquivo_path', a.assinatura_arquivo,
          'arquivo_nome', NULL,
          'arquivo_mime', NULL,
          'arquivo_hash', a.assinatura_hash,
          'registrado_em_servidor', a.registrado_em_servidor,
          'confirmado_em', a.assinado_em_dispositivo,
          'integrity_hmac', a.integrity_hmac,
          'integrity_payload_version', a.integrity_payload_version,
          'selado_em', a.selado_em,
          'selado_origem', a.selado_origem
        )
      END AS evidencia
    FROM public.retiradas r
    LEFT JOIN public.solicitacoes_epi s ON s.id = r.solicitacao_id
    LEFT JOIN public.aceites_epi a ON a.retirada_id = r.id
    LEFT JOIN public.contingencia_documentos cd ON cd.retirada_id = r.id
    WHERE r.id = ANY(_retirada_ids)
  )
  SELECT jsonb_build_object(
    'schema_version', 'DOC_EPI_V2',
    'documento_id', v_documento_id,
    'protocolo', v_protocolo,
    'tipo', _tipo,
    'colaborador_id', v_colaborador_id,
    'periodo_inicio', _periodo_inicio,
    'periodo_fim', _periodo_fim,
    'gerado_em', v_gerado_em,
    'gerado_por', v_gerado_por,
    'evidencias', jsonb_agg(evidencia ORDER BY data_retirada, retirada_id)
  ) INTO v_conteudo
  FROM evidencias;

  v_hash := encode(extensions.digest(convert_to(v_conteudo::text, 'UTF8'), 'sha256'), 'hex');
  v_hmac := mcm_private.calcular_selo_documento_epi(
    v_documento_id, v_protocolo, _tipo, v_colaborador_id,
    _periodo_inicio, _periodo_fim, v_conteudo, v_hash,
    v_gerado_por, v_gerado_em, v_key_version
  );

  INSERT INTO public.documentos_epi_emitidos (
    id, protocolo, tipo, colaborador_id, periodo_inicio, periodo_fim,
    conteudo, hash_documento, integrity_hmac, integrity_key_version,
    gerado_por, gerado_em
  ) VALUES (
    v_documento_id, v_protocolo, _tipo, v_colaborador_id, _periodo_inicio, _periodo_fim,
    v_conteudo, v_hash, v_hmac, v_key_version, v_gerado_por, v_gerado_em
  );

  INSERT INTO public.documento_epi_retiradas (documento_id, retirada_id)
  SELECT v_documento_id, x.id
  FROM (SELECT DISTINCT unnest(_retirada_ids) AS id) x;

  -- Mantem a relacao antiga para retiradas que possuem aceite eletronico.
  INSERT INTO public.documento_epi_aceites (documento_id, aceite_id)
  SELECT v_documento_id, a.id
  FROM public.aceites_epi a
  WHERE a.retirada_id = ANY(_retirada_ids)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.eventos_aceite (
    retirada_id, aceite_id, tipo_evento, usuario_id, data_hora, dados_adicionais
  )
  SELECT
    r.id,
    a.id,
    CASE WHEN _tipo = 'COMPROVANTE_ACEITE' THEN 'COMPROVANTE_GERADO' ELSE 'FICHA_CONSOLIDADA_GERADA' END,
    v_gerado_por,
    v_gerado_em,
    jsonb_build_object(
      'documento_id', v_documento_id,
      'protocolo_documento', v_protocolo,
      'hash_documento', v_hash,
      'periodo_inicio', _periodo_inicio,
      'periodo_fim', _periodo_fim,
      'origem_evidencia', CASE WHEN r.origem::text = 'CONTINGENCIA' THEN 'FICHA_FISICA' ELSE 'ACEITE_ELETRONICO' END
    )
  FROM public.retiradas r
  LEFT JOIN public.aceites_epi a ON a.retirada_id = r.id
  WHERE r.id = ANY(_retirada_ids);

  RETURN QUERY SELECT v_documento_id, v_protocolo, v_hash, v_gerado_em;
END;
$$;

REVOKE ALL ON FUNCTION public.emitir_documento_epi_retiradas(TEXT, UUID[], DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.emitir_documento_epi_retiradas(TEXT, UUID[], DATE, DATE) TO authenticated;
