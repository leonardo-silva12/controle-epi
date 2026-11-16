-- CA dos EPIs vindo do SIGOB e preservado historicamente na Central.
-- A Central nao possui cadastro manual de CA. A integracao SIGOB sincroniza o
-- catalogo tecnico e a Central congela o CA vigente na solicitacao/retirada/snapshot.
-- O payload aceita CA apenas como fallback de integracao; quando houver item no
-- catalogo sincronizado, o valor do catalogo prevalece.

ALTER TABLE public.solicitacao_epi_itens
  ADD COLUMN IF NOT EXISTS ca TEXT;

ALTER TABLE public.retirada_itens
  ADD COLUMN IF NOT EXISTS ca TEXT;

COMMENT ON COLUMN public.solicitacao_epi_itens.ca IS
  'CA informado pela integracao SIGOB no momento da solicitacao. Sem edicao manual na Central.';
COMMENT ON COLUMN public.retirada_itens.ca IS
  'Snapshot historico do CA informado pelo SIGOB no momento da retirada. Nao deve acompanhar alteracoes futuras do cadastro atual.';

CREATE INDEX IF NOT EXISTS idx_retirada_itens_ca
  ON public.retirada_itens(ca)
  WHERE ca IS NOT NULL;


-- Espelho tecnico do catalogo SIGOB. Nao existe tela de manutencao manual.
-- A TI/servico de integracao atualiza esta tabela com service_role.
CREATE TABLE IF NOT EXISTS public.catalogo_epi_sigob (
  codigo_item TEXT PRIMARY KEY,
  descricao_item TEXT NOT NULL,
  ca TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  sincronizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.catalogo_epi_sigob IS
  'Cache tecnico do catalogo de EPIs do SIGOB. Fonte para descricao e CA; sem manutencao manual pela aplicacao.';
COMMENT ON COLUMN public.catalogo_epi_sigob.ca IS
  'Certificado de Aprovacao recebido do SIGOB para o item atual.';

ALTER TABLE public.catalogo_epi_sigob ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.catalogo_epi_sigob TO authenticated;
GRANT ALL ON public.catalogo_epi_sigob TO service_role;

DROP POLICY IF EXISTS "catalogo_epi_sigob_select" ON public.catalogo_epi_sigob;
CREATE POLICY "catalogo_epi_sigob_select" ON public.catalogo_epi_sigob
FOR SELECT TO authenticated
USING (true);

-- O catalogo exibido na Central continua limitado aos EPIs controlados pela matriz
-- de periodicidade. Quando o SIGOB estiver sincronizado, descricao e CA vem dele.
CREATE OR REPLACE FUNCTION public.listar_catalogo_epi_sigob()
RETURNS TABLE (codigo_item TEXT, descricao_item TEXT, ca TEXT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.codigo_item,
    COALESCE(NULLIF(btrim(c.descricao_item), ''), p.descricao_item) AS descricao_item,
    NULLIF(btrim(c.ca), '') AS ca
  FROM public.epi_periodicidades p
  LEFT JOIN public.catalogo_epi_sigob c
    ON c.codigo_item = p.codigo_item
  WHERE p.ativo = true
    AND COALESCE(c.ativo, true) = true
  ORDER BY COALESCE(NULLIF(btrim(c.descricao_item), ''), p.descricao_item);
$$;

REVOKE ALL ON FUNCTION public.listar_catalogo_epi_sigob() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listar_catalogo_epi_sigob() TO authenticated;
CREATE OR REPLACE FUNCTION public.criar_solicitacao_epi(
  _colaborador_id UUID,
  _itens JSONB,
  _observacao TEXT DEFAULT NULL,
  _client_token UUID DEFAULT NULL
)
RETURNS TABLE (solicitacao_id UUID, numero BIGINT, status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_colaborador public.colaboradores%ROWTYPE;
  v_id UUID;
  v_numero BIGINT;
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
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;

  IF _client_token IS NOT NULL THEN
    SELECT s.id, s.numero INTO v_id, v_numero
    FROM public.solicitacoes_epi s
    WHERE s.client_token = _client_token;
    IF FOUND THEN
      RETURN QUERY SELECT v_id, v_numero, (SELECT s.status FROM public.solicitacoes_epi s WHERE s.id = v_id);
      RETURN;
    END IF;
  END IF;

  SELECT * INTO v_colaborador
  FROM public.colaboradores
  WHERE id = _colaborador_id AND ativo = true;
  IF NOT FOUND OR v_colaborador.obra_id IS NULL THEN
    RAISE EXCEPTION 'Colaborador ativo com obra definida nao encontrado.';
  END IF;

  IF NOT public.pode_solicitar_epi(v_colaborador.obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para solicitar EPI nesta obra.';
  END IF;

  IF jsonb_typeof(_itens) <> 'array' OR jsonb_array_length(_itens) = 0 THEN
    RAISE EXCEPTION 'Inclua pelo menos um EPI na solicitacao.';
  END IF;

  INSERT INTO public.solicitacoes_epi (
    client_token, obra_id, colaborador_id, tipo, status, observacao, criado_por
  ) VALUES (
    _client_token, v_colaborador.obra_id, v_colaborador.id, 'DIGITAL', 'PENDENTE', NULLIF(btrim(_observacao), ''), auth.uid()
  ) RETURNING id, solicitacoes_epi.numero INTO v_id, v_numero;

  FOR v_item IN SELECT value FROM jsonb_array_elements(_itens)
  LOOP
    v_codigo := btrim(COALESCE(v_item->>'codigo_item', ''));
    v_qtd := COALESCE(NULLIF(v_item->>'quantidade', '')::NUMERIC, 0);
    v_motivo := COALESCE(v_item->>'motivo', '');
    v_item_obs := NULLIF(btrim(COALESCE(v_item->>'observacao', '')), '');
    v_descricao_sigob := NULLIF(btrim(COALESCE(v_item->>'descricao_item', '')), '');
    v_ca := NULLIF(btrim(COALESCE(v_item->>'ca', '')), '');

    IF v_codigo = '' OR v_qtd <= 0 THEN RAISE EXCEPTION 'Item de solicitacao invalido.'; END IF;
    IF v_motivo NOT IN ('PRIMEIRA_ENTREGA','DESGASTE_NATURAL','DANIFICADO','PERDA','CONTAMINACAO','TROCA_FUNCAO_ATIVIDADE','OUTRO') THEN
      RAISE EXCEPTION 'Motivo de solicitacao invalido.';
    END IF;

    SELECT * INTO v_epi FROM public.epi_periodicidades WHERE codigo_item = v_codigo AND ativo = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na tabela de periodicidade.', v_codigo; END IF;

    SELECT NULLIF(btrim(c.descricao_item), ''), NULLIF(btrim(c.ca), '')
    INTO v_descricao_catalogo, v_ca_catalogo
    FROM public.catalogo_epi_sigob c
    WHERE c.codigo_item = v_codigo AND c.ativo = true;

    v_descricao_sigob := COALESCE(v_descricao_catalogo, v_descricao_sigob);
    v_ca := COALESCE(v_ca_catalogo, v_ca);

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(v_colaborador.id, v_colaborador.obra_id, v_codigo, now());

    INSERT INTO public.solicitacao_epi_itens (
      solicitacao_id, codigo_item, descricao_item, ca, quantidade, unidade, motivo, observacao,
      prazo_status, severidade_aplicada, periodicidade_dias, retirada_anterior_em,
      retirada_permitida_em, dias_antecipacao
    ) VALUES (
      v_id, v_codigo, COALESCE(v_descricao_sigob, v_epi.descricao_item), v_ca, v_qtd, 'UN', v_motivo, v_item_obs,
      v_avaliacao.prazo_status, v_avaliacao.severidade_aplicada, v_avaliacao.periodicidade_dias,
      v_avaliacao.retirada_anterior_em, v_avaliacao.retirada_permitida_em, v_avaliacao.dias_antecipacao
    );
  END LOOP;

  RETURN QUERY SELECT v_id, v_numero, 'PENDENTE'::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.atualizar_solicitacao_epi(
  _solicitacao_id UUID,
  _colaborador_id UUID,
  _itens JSONB,
  _observacao TEXT DEFAULT NULL
)
RETURNS TABLE (solicitacao_id UUID, numero BIGINT, status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_s public.solicitacoes_epi%ROWTYPE;
  v_colaborador public.colaboradores%ROWTYPE;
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
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;

  SELECT * INTO v_s
  FROM public.solicitacoes_epi
  WHERE id = _solicitacao_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;
  IF v_s.tipo <> 'DIGITAL' THEN RAISE EXCEPTION 'Somente solicitacoes digitais podem ser editadas.'; END IF;
  IF v_s.status NOT IN ('PENDENTE', 'AGUARDANDO_ESTOQUE') OR v_s.retirada_id IS NOT NULL THEN
    RAISE EXCEPTION 'A solicitacao nao pode mais ser editada porque o atendimento ja foi iniciado.';
  END IF;

  IF NOT public.is_qsms_admin() AND NOT (public.is_tst() AND v_s.criado_por = auth.uid()) THEN
    RAISE EXCEPTION 'Usuario sem permissao para editar esta solicitacao.';
  END IF;

  SELECT * INTO v_colaborador
  FROM public.colaboradores
  WHERE id = _colaborador_id AND ativo = true;

  IF NOT FOUND OR v_colaborador.obra_id IS NULL THEN
    RAISE EXCEPTION 'Colaborador ativo com obra definida nao encontrado.';
  END IF;

  IF NOT public.pode_solicitar_epi(v_colaborador.obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para solicitar EPI nesta obra.';
  END IF;

  IF jsonb_typeof(_itens) <> 'array' OR jsonb_array_length(_itens) = 0 THEN
    RAISE EXCEPTION 'Inclua pelo menos um EPI na solicitacao.';
  END IF;

  UPDATE public.solicitacoes_epi
  SET obra_id = v_colaborador.obra_id,
      colaborador_id = v_colaborador.id,
      observacao = NULLIF(btrim(_observacao), ''),
      status = 'PENDENTE',
      estoque_observacao = NULL,
      estoque_atualizado_em = NULL,
      estoque_atualizado_por = NULL,
      atualizado_em = now()
  WHERE id = v_s.id;

  DELETE FROM public.solicitacao_epi_itens WHERE solicitacao_id = v_s.id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(_itens)
  LOOP
    v_codigo := btrim(COALESCE(v_item->>'codigo_item', ''));
    v_qtd := COALESCE(NULLIF(v_item->>'quantidade', '')::NUMERIC, 0);
    v_motivo := COALESCE(v_item->>'motivo', '');
    v_item_obs := NULLIF(btrim(COALESCE(v_item->>'observacao', '')), '');
    v_descricao_sigob := NULLIF(btrim(COALESCE(v_item->>'descricao_item', '')), '');
    v_ca := NULLIF(btrim(COALESCE(v_item->>'ca', '')), '');

    IF v_codigo = '' OR v_qtd <= 0 THEN RAISE EXCEPTION 'Item de solicitacao invalido.'; END IF;
    IF v_motivo NOT IN ('PRIMEIRA_ENTREGA','DESGASTE_NATURAL','DANIFICADO','PERDA','CONTAMINACAO','TROCA_FUNCAO_ATIVIDADE','OUTRO') THEN
      RAISE EXCEPTION 'Motivo de solicitacao invalido.';
    END IF;

    SELECT * INTO v_epi
    FROM public.epi_periodicidades
    WHERE codigo_item = v_codigo AND ativo = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na tabela de periodicidade.', v_codigo; END IF;

    SELECT NULLIF(btrim(c.descricao_item), ''), NULLIF(btrim(c.ca), '')
    INTO v_descricao_catalogo, v_ca_catalogo
    FROM public.catalogo_epi_sigob c
    WHERE c.codigo_item = v_codigo AND c.ativo = true;

    v_descricao_sigob := COALESCE(v_descricao_catalogo, v_descricao_sigob);
    v_ca := COALESCE(v_ca_catalogo, v_ca);

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(v_colaborador.id, v_colaborador.obra_id, v_codigo, now());

    INSERT INTO public.solicitacao_epi_itens (
      solicitacao_id, codigo_item, descricao_item, ca, quantidade, unidade, motivo, observacao,
      prazo_status, severidade_aplicada, periodicidade_dias, retirada_anterior_em,
      retirada_permitida_em, dias_antecipacao, indisponivel_estoque, estoque_observacao
    ) VALUES (
      v_s.id, v_codigo, COALESCE(v_descricao_sigob, v_epi.descricao_item), v_ca, v_qtd, 'UN', v_motivo, v_item_obs,
      v_avaliacao.prazo_status, v_avaliacao.severidade_aplicada, v_avaliacao.periodicidade_dias,
      v_avaliacao.retirada_anterior_em, v_avaliacao.retirada_permitida_em, v_avaliacao.dias_antecipacao,
      false, NULL
    );
  END LOOP;

  RETURN QUERY SELECT v_s.id, v_s.numero, 'PENDENTE'::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.iniciar_entrega_solicitacao(_solicitacao_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_s public.solicitacoes_epi%ROWTYPE;
  v_retirada_id UUID;
BEGIN
  SELECT * INTO v_s FROM public.solicitacoes_epi WHERE id = _solicitacao_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;

  IF v_s.status = 'EM_ATENDIMENTO' AND v_s.retirada_id IS NOT NULL THEN
    RETURN v_s.retirada_id;
  END IF;
  IF v_s.status <> 'PENDENTE' OR v_s.tipo <> 'DIGITAL' THEN
    RAISE EXCEPTION 'Solicitacao indisponivel para atendimento.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) OR NOT public.tem_acesso_obra(v_s.obra_id) THEN
    RAISE EXCEPTION 'Almoxarife sem acesso a esta obra.';
  END IF;

  INSERT INTO public.retiradas (
    obra_id, colaborador_id, origem, data_retirada, status, criado_por, solicitacao_id
  ) VALUES (
    v_s.obra_id, v_s.colaborador_id, 'SOLICITACAO', now(), 'AGUARDANDO_ACEITE', auth.uid(), v_s.id
  ) RETURNING id INTO v_retirada_id;

  -- No inicio efetivo da entrega, consulta novamente o espelho atual do SIGOB.
  -- Assim, se o CA tiver sido atualizado entre a solicitacao e a retirada, o
  -- snapshot historico da retirada usa o valor vigente na entrega. Se ainda
  -- nao houver sincronizacao, preserva o valor carregado na solicitacao.
  INSERT INTO public.retirada_itens (retirada_id, codigo_item, descricao_item, ca, quantidade, unidade)
  SELECT
    v_retirada_id,
    si.codigo_item,
    COALESCE(NULLIF(btrim(c.descricao_item), ''), si.descricao_item),
    COALESCE(NULLIF(btrim(c.ca), ''), si.ca),
    si.quantidade,
    si.unidade
  FROM public.solicitacao_epi_itens si
  LEFT JOIN public.catalogo_epi_sigob c
    ON c.codigo_item = si.codigo_item AND c.ativo = true
  WHERE si.solicitacao_id = v_s.id
  ORDER BY si.criado_em, si.id;

  UPDATE public.solicitacoes_epi
  SET status = 'EM_ATENDIMENTO', retirada_id = v_retirada_id, atendido_por = auth.uid(), atualizado_em = now()
  WHERE id = v_s.id;

  INSERT INTO public.eventos_aceite (retirada_id, tipo_evento, usuario_id, dados_adicionais)
  VALUES (v_retirada_id, 'SOLICITACAO_INICIADA', auth.uid(), jsonb_build_object('solicitacao_id', v_s.id, 'numero', v_s.numero));

  RETURN v_retirada_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.registrar_contingencia_epi(
  _colaborador_id UUID,
  _data_retirada TIMESTAMPTZ,
  _itens JSONB,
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
SET search_path = public, mcm_private
AS $$
DECLARE
  v_colaborador public.colaboradores%ROWTYPE;
  v_s_id UUID;
  v_numero BIGINT;
  v_codigo_contingencia TEXT;
  v_r_id UUID;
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
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;
  IF _data_retirada IS NULL OR _data_retirada > now() + interval '5 minutes' THEN
    RAISE EXCEPTION 'Informe uma data real de retirada valida.';
  END IF;

  IF _client_token IS NOT NULL THEN
    SELECT s.id, s.numero, s.retirada_id
    INTO v_s_id, v_numero, v_r_id
    FROM public.solicitacoes_epi s
    WHERE s.client_token = _client_token;

    IF FOUND THEN
      v_codigo_contingencia := 'CONT-' || lpad(v_numero::text, 6, '0');
      RETURN QUERY SELECT v_s_id, v_numero, v_codigo_contingencia, v_r_id;
      RETURN;
    END IF;
  END IF;

  SELECT * INTO v_colaborador
  FROM public.colaboradores
  WHERE id = _colaborador_id AND ativo = true;

  IF NOT FOUND OR v_colaborador.obra_id IS NULL THEN
    RAISE EXCEPTION 'Colaborador ativo com obra definida nao encontrado.';
  END IF;
  IF NOT public.pode_solicitar_epi(v_colaborador.obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para registrar contingencia nesta obra.';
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

  INSERT INTO public.retiradas (
    obra_id, colaborador_id, origem, data_retirada, status, criado_por, solicitacao_id
  ) VALUES (
    v_colaborador.obra_id, v_colaborador.id, 'CONTINGENCIA', _data_retirada, 'AGUARDANDO_ACEITE', auth.uid(), v_s_id
  )
  RETURNING id INTO v_r_id;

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
      RAISE EXCEPTION 'Motivo invalido.';
    END IF;

    SELECT * INTO v_epi
    FROM public.epi_periodicidades
    WHERE codigo_item = v_codigo AND ativo = true;

    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na tabela de periodicidade.', v_codigo; END IF;

    SELECT NULLIF(btrim(c.descricao_item), ''), NULLIF(btrim(c.ca), '')
    INTO v_descricao_catalogo, v_ca_catalogo
    FROM public.catalogo_epi_sigob c
    WHERE c.codigo_item = v_codigo AND c.ativo = true;

    v_descricao_sigob := COALESCE(v_descricao_catalogo, v_descricao_sigob);
    v_ca := COALESCE(v_ca_catalogo, v_ca);

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(
      v_colaborador.id,
      v_colaborador.obra_id,
      v_codigo,
      _data_retirada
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

  UPDATE public.solicitacoes_epi
  SET retirada_id = v_r_id
  WHERE id = v_s_id;

  -- A retirada nasce aberta apenas para permitir a gravacao dos itens imutaveis.
  -- Depois do snapshot operacional estar completo, a contingencia e encerrada.
  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = v_r_id;

  INSERT INTO public.eventos_aceite (
    retirada_id, tipo_evento, usuario_id, dados_adicionais
  ) VALUES (
    v_r_id,
    'CONTINGENCIA_MANUAL_REGISTRADA',
    auth.uid(),
    jsonb_build_object(
      'solicitacao_id', v_s_id,
      'numero', v_numero,
      'codigo_contingencia', v_codigo_contingencia,
      'data_retirada_informada', _data_retirada,
      'registrado_no_sistema_em', now(),
      'sem_aceite_digital', true
    )
  );

  RETURN QUERY SELECT v_s_id, v_numero, v_codigo_contingencia, v_r_id;
END;
$$;

CREATE OR REPLACE FUNCTION mcm_private.montar_snapshot_retirada(_retirada_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'retirada_id', r.id,
    'sigob_id', r.sigob_id,
    'origem', r.origem,
    'solicitacao_id', r.solicitacao_id,
    'solicitacao_numero', s.numero,
    'solicitacao_tipo', s.tipo,
    'codigo_contingencia', CASE
      WHEN s.tipo = 'CONTINGENCIA' THEN 'CONT-' || lpad(s.numero::text, 6, '0')
      ELSE NULL
    END,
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
          'ca', ri.ca,
          'quantidade', ri.quantidade,
          'unidade', ri.unidade,
          'motivo_solicitacao', si.motivo,
          'observacao_solicitacao', si.observacao,
          'retirada_item_controle', CASE WHEN rc.retirada_item_id IS NULL THEN NULL ELSE jsonb_build_object(
            'status', rc.status,
            'severidade_aplicada', rc.severidade_aplicada,
            'periodicidade_dias', rc.periodicidade_dias,
            'retirada_anterior_em', rc.retirada_anterior_em,
            'retirada_permitida_em', rc.retirada_permitida_em,
            'dias_antecipacao', rc.dias_antecipacao,
            'motivo', rc.motivo
          ) END
        ) ORDER BY ri.created_at, ri.id
      )
      FROM public.retirada_itens ri
      LEFT JOIN public.retirada_item_controle rc ON rc.retirada_item_id = ri.id
      LEFT JOIN public.solicitacao_epi_itens si
        ON si.solicitacao_id = r.solicitacao_id
       AND si.codigo_item = ri.codigo_item
      WHERE ri.retirada_id = r.id
    ), '[]'::jsonb),
    'termo_versao', 'EPI_RECEBIMENTO_V1',
    'termo_texto', 'Declaro que recebi os Equipamentos de Protecao Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relacao corresponde a entrega realizada.'
  )
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  LEFT JOIN public.solicitacoes_epi s ON s.id = r.solicitacao_id
  WHERE r.id = _retirada_id;
$$;

CREATE OR REPLACE FUNCTION public.registrar_recebimento_epi_biometrico(
  _retirada_id UUID,
  _confirmado_em_dispositivo TIMESTAMPTZ DEFAULT NULL,
  _user_agent TEXT DEFAULT NULL,
  _metadados JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (aceite_id UUID, protocolo TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_retirada public.retiradas%ROWTYPE;
  v_aceite_id UUID := gen_random_uuid();
  v_protocolo TEXT;
  v_termo_versao CONSTANT TEXT := 'EPI_RECEBIMENTO_BIOMETRIA_V1';
  v_termo_texto CONSTANT TEXT := 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.';
  v_snapshot JSONB;
  v_snapshot_hash TEXT;
  v_headers JSONB := '{}'::jsonb;
  v_ip TEXT;
  v_metadados JSONB := COALESCE(_metadados, '{}'::jsonb);
  v_registrado_em TIMESTAMPTZ := clock_timestamp();
  v_confirmado_em TIMESTAMPTZ := COALESCE(_confirmado_em_dispositivo, clock_timestamp());
  v_key_version INTEGER;
  v_integrity_hmac TEXT;
  v_cfg public.biometria_config%ROWTYPE;
  v_verificacao public.biometria_verificacoes%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF v_confirmado_em > clock_timestamp() + interval '5 minutes' THEN
    RAISE EXCEPTION 'Data de confirmacao invalida.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem confirmar o recebimento.';
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas r
  WHERE r.id = _retirada_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Retirada nao encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_retirada.obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a obra desta retirada.';
  END IF;

  IF v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    RAISE EXCEPTION 'Esta retirada nao esta disponivel para confirmacao.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.aceites_epi a WHERE a.retirada_id = _retirada_id) THEN
    RAISE EXCEPTION 'Esta retirada ja possui recebimento registrado.';
  END IF;

  SELECT * INTO v_cfg FROM public.biometria_config WHERE id = 1;
  IF NOT FOUND OR v_cfg.modo <> 'PROVEDOR_REAL' THEN
    RAISE EXCEPTION 'A confirmacao digital sem assinatura exige biometria real ativa.';
  END IF;

  -- Usa sempre a tentativa biometrica mais recente. Uma tentativa posterior
  -- reprovada/inconclusiva impede o reaproveitamento de uma aprovacao antiga.
  SELECT * INTO v_verificacao
  FROM public.biometria_verificacoes v
  WHERE v.retirada_id = v_retirada.id
    AND v.colaborador_id = v_retirada.colaborador_id
    AND v.usuario_id = auth.uid()
    AND v.modo = 'REAL'
    AND v.provedor = v_cfg.provedor
    AND v.capturado_em <= v_confirmado_em + interval '2 minutes'
  ORDER BY v.capturado_em DESC
  LIMIT 1;

  IF NOT FOUND
     OR v_verificacao.resultado <> 'APROVADA'
     OR v_verificacao.match_resultado <> 'APROVADO'
     OR v_verificacao.valido_ate IS NULL
     OR v_verificacao.valido_ate < v_confirmado_em
     OR (v_cfg.exigir_prova_vida AND v_verificacao.prova_vida_resultado <> 'APROVADA') THEN
    RAISE EXCEPTION 'Valide a identidade do colaborador por biometria antes de confirmar o recebimento.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_key_version IS NULL THEN
    RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.';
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
          'ca', ri.ca,
          'quantidade', ri.quantidade,
          'unidade', ri.unidade
        ) ORDER BY ri.created_at, ri.id
      )
      FROM public.retirada_itens ri
      WHERE ri.retirada_id = r.id
    ), '[]'::jsonb),
    'termo_versao', v_termo_versao,
    'termo_texto', v_termo_texto,
    'metodo_confirmacao', 'BIOMETRIA_FACIAL',
    'verificacao_biometrica_id', v_verificacao.id
  ) INTO v_snapshot
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  WHERE r.id = _retirada_id;

  v_snapshot_hash := encode(extensions.digest(convert_to(v_snapshot::text, 'UTF8'), 'sha256'), 'hex');
  v_protocolo := 'ACE-' || to_char(v_registrado_em, 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  BEGIN
    v_headers := COALESCE(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
  EXCEPTION WHEN OTHERS THEN
    v_headers := '{}'::jsonb;
  END;

  v_ip := NULLIF(
    trim(split_part(COALESCE(v_headers->>'x-forwarded-for', v_headers->>'cf-connecting-ip', ''), ',', 1)),
    ''
  );

  v_metadados := v_metadados || jsonb_build_object(
    'metodo_confirmacao', 'BIOMETRIA_FACIAL',
    'assinatura_desenhada', false,
    'verificacao_biometrica_id', v_verificacao.id
  );

  v_integrity_hmac := mcm_private.calcular_selo_aceite(
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    NULL,
    NULL,
    auth.uid(),
    v_confirmado_em,
    v_registrado_em,
    v_ip,
    _user_agent,
    v_metadados,
    v_key_version
  );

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
    registrado_em_servidor,
    ip,
    user_agent,
    metadados,
    integrity_hmac,
    integrity_key_version,
    integrity_payload_version,
    selado_em,
    selado_origem
  ) VALUES (
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    NULL,
    NULL,
    auth.uid(),
    v_confirmado_em,
    v_registrado_em,
    v_ip,
    _user_agent,
    v_metadados,
    v_integrity_hmac,
    v_key_version,
    'ACEITE_HMAC_V1',
    v_registrado_em,
    'REGISTRO'
  );

  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = _retirada_id;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  ) VALUES (
    _retirada_id,
    v_aceite_id,
    'ACEITE_REGISTRADO',
    auth.uid(),
    v_registrado_em,
    jsonb_build_object(
      'protocolo', v_protocolo,
      'metodo_confirmacao', 'BIOMETRIA_FACIAL',
      'verificacao_biometrica_id', v_verificacao.id,
      'snapshot_hash', v_snapshot_hash,
      'integrity_payload_version', 'ACEITE_HMAC_V1',
      'integrity_key_version', v_key_version,
      'selado_origem', 'REGISTRO',
      'confirmado_em_dispositivo', v_confirmado_em
    )
  );

  RETURN QUERY SELECT v_aceite_id, v_protocolo;
END;
$$;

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
  v_ca TEXT;
  v_ca_catalogo TEXT;
  v_descricao_catalogo TEXT;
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
    v_ca := NULLIF(trim(COALESCE(v_item->>'ca', '')), '');

    -- Itens originais preservam o CA historico recebido no payload. Para item
    -- novo ou cujo codigo tenha sido alterado pela correcao, o frontend envia
    -- CA nulo e o backend completa com o catalogo atual do SIGOB, se disponivel.
    IF v_ca IS NULL AND v_codigo IS NOT NULL THEN
      SELECT NULLIF(btrim(c.descricao_item), ''), NULLIF(btrim(c.ca), '')
      INTO v_descricao_catalogo, v_ca_catalogo
      FROM public.catalogo_epi_sigob c
      WHERE c.codigo_item = v_codigo AND c.ativo = true;

      v_descricao := COALESCE(v_descricao_catalogo, v_descricao);
      v_ca := v_ca_catalogo;
    END IF;

    INSERT INTO public.retirada_itens (
      retirada_id,
      codigo_item,
      descricao_item,
      ca,
      quantidade,
      unidade
    ) VALUES (
      v_nova_retirada_id,
      v_codigo,
      v_descricao,
      v_ca,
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

