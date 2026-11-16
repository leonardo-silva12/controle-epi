-- Contingencia sem referencia manual de papel.
-- O identificador oficial passa a ser derivado do numero interno da solicitacao:
-- CONT-000001, CONT-000002, ...
-- A coluna voucher_manual e preservada apenas por compatibilidade/historico de registros antigos.

DO $$
DECLARE
  v_constraint RECORD;
BEGIN
  FOR v_constraint IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.solicitacoes_epi'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%voucher_manual%'
  LOOP
    EXECUTE format('ALTER TABLE public.solicitacoes_epi DROP CONSTRAINT %I', v_constraint.conname);
  END LOOP;
END $$;

ALTER TABLE public.solicitacoes_epi
  DROP CONSTRAINT IF EXISTS solicitacoes_epi_tipo_contingencia_check;

ALTER TABLE public.solicitacoes_epi
  ADD CONSTRAINT solicitacoes_epi_tipo_contingencia_check
  CHECK (
    (tipo = 'DIGITAL' AND data_contingencia IS NULL)
    OR
    (tipo = 'CONTINGENCIA' AND data_contingencia IS NOT NULL)
  );

COMMENT ON COLUMN public.solicitacoes_epi.voucher_manual IS
  'Campo legado. Nao e utilizado por novas contingencias; o codigo oficial e derivado de solicitacoes_epi.numero.';

DROP FUNCTION IF EXISTS public.registrar_contingencia_epi(UUID, TIMESTAMPTZ, TEXT, JSONB, TEXT, UUID);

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
    v_colaborador.obra_id, v_colaborador.id, 'CONTINGENCIA', _data_retirada, 'CONCLUIDA', auth.uid(), v_s_id
  )
  RETURNING id INTO v_r_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(_itens)
  LOOP
    v_codigo := btrim(COALESCE(v_item->>'codigo_item', ''));
    v_qtd := COALESCE(NULLIF(v_item->>'quantidade', '')::NUMERIC, 0);
    v_motivo := COALESCE(v_item->>'motivo', '');
    v_item_obs := NULLIF(btrim(COALESCE(v_item->>'observacao', '')), '');

    IF v_codigo = '' OR v_qtd <= 0 THEN RAISE EXCEPTION 'Item de contingencia invalido.'; END IF;
    IF v_motivo NOT IN ('PRIMEIRA_ENTREGA','DESGASTE_NATURAL','DANIFICADO','PERDA','CONTAMINACAO','TROCA_FUNCAO_ATIVIDADE','OUTRO') THEN
      RAISE EXCEPTION 'Motivo invalido.';
    END IF;

    SELECT * INTO v_epi
    FROM public.epi_periodicidades
    WHERE codigo_item = v_codigo AND ativo = true;

    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na tabela de periodicidade.', v_codigo; END IF;

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(
      v_colaborador.id,
      v_colaborador.obra_id,
      v_codigo,
      _data_retirada
    );

    INSERT INTO public.solicitacao_epi_itens (
      solicitacao_id, codigo_item, descricao_item, quantidade, unidade, motivo, observacao,
      prazo_status, severidade_aplicada, periodicidade_dias, retirada_anterior_em,
      retirada_permitida_em, dias_antecipacao
    ) VALUES (
      v_s_id, v_codigo, v_epi.descricao_item, v_qtd, 'UN', v_motivo, v_item_obs,
      v_avaliacao.prazo_status, v_avaliacao.severidade_aplicada, v_avaliacao.periodicidade_dias,
      v_avaliacao.retirada_anterior_em, v_avaliacao.retirada_permitida_em, v_avaliacao.dias_antecipacao
    );

    INSERT INTO public.retirada_itens (
      retirada_id, codigo_item, descricao_item, quantidade, unidade
    ) VALUES (
      v_r_id, v_codigo, v_epi.descricao_item, v_qtd, 'UN'
    );
  END LOOP;

  UPDATE public.solicitacoes_epi
  SET retirada_id = v_r_id
  WHERE id = v_s_id;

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

REVOKE ALL ON FUNCTION public.registrar_contingencia_epi(UUID, TIMESTAMPTZ, JSONB, TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_contingencia_epi(UUID, TIMESTAMPTZ, JSONB, TEXT, UUID) TO authenticated;

-- Os novos snapshots deixam de carregar a referencia legada de papel e passam a expor
-- somente o codigo sistemico de contingencia.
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

REVOKE ALL ON FUNCTION mcm_private.montar_snapshot_retirada(UUID) FROM PUBLIC, anon, authenticated;
