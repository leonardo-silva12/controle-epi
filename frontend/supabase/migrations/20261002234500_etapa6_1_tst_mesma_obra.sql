-- Etapa 6.1 - TST pode corrigir/cancelar solicitacao devolvida de qualquer TST da mesma obra.
-- Mantem a seguranca por vinculo de obra via public.pode_solicitar_epi().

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
  v_era_devolvida BOOLEAN := false;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Usuario nao autenticado.'; END IF;

  SELECT * INTO v_s
  FROM public.solicitacoes_epi
  WHERE id = _solicitacao_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;
  IF v_s.tipo <> 'DIGITAL' THEN RAISE EXCEPTION 'Somente solicitacoes digitais podem ser editadas.'; END IF;
  IF v_s.status NOT IN ('PENDENTE', 'AGUARDANDO_ESTOQUE', 'DEVOLVIDA_TST') OR v_s.retirada_id IS NOT NULL THEN
    RAISE EXCEPTION 'A solicitacao nao pode mais ser editada porque o atendimento ja foi iniciado.';
  END IF;

  v_era_devolvida := v_s.status = 'DEVOLVIDA_TST';

  IF NOT public.pode_solicitar_epi(v_s.obra_id) THEN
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

  IF v_era_devolvida THEN
    INSERT INTO public.solicitacao_epi_eventos (solicitacao_id, tipo_evento, usuario_id, dados)
    VALUES (
      v_s.id,
      'REENVIADA_TST',
      auth.uid(),
      jsonb_build_object(
        'motivo_devolucao', v_s.devolucao_motivo,
        'observacao_devolucao', v_s.devolucao_observacao,
        'devolvido_em', v_s.devolvido_em
      )
    );
  END IF;

  RETURN QUERY SELECT v_s.id, v_s.numero, 'PENDENTE'::TEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.atualizar_solicitacao_epi(UUID, UUID, JSONB, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atualizar_solicitacao_epi(UUID, UUID, JSONB, TEXT) TO authenticated;


CREATE OR REPLACE FUNCTION public.cancelar_solicitacao_epi(_solicitacao_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_s public.solicitacoes_epi%ROWTYPE;
BEGIN
  SELECT * INTO v_s
  FROM public.solicitacoes_epi
  WHERE id = _solicitacao_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;
  IF v_s.status NOT IN ('PENDENTE', 'AGUARDANDO_ESTOQUE', 'DEVOLVIDA_TST') THEN
    RAISE EXCEPTION 'Somente solicitacoes ainda nao atendidas podem ser canceladas.';
  END IF;
  IF NOT public.pode_solicitar_epi(v_s.obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para cancelar esta solicitacao.';
  END IF;

  UPDATE public.solicitacoes_epi
  SET status = 'CANCELADA', atualizado_em = now()
  WHERE id = v_s.id;

  IF v_s.status = 'DEVOLVIDA_TST' THEN
    INSERT INTO public.solicitacao_epi_eventos (solicitacao_id, tipo_evento, usuario_id, dados)
    VALUES (
      v_s.id,
      'CANCELADA_APOS_DEVOLUCAO',
      auth.uid(),
      jsonb_build_object(
        'motivo_devolucao', v_s.devolucao_motivo,
        'observacao_devolucao', v_s.devolucao_observacao,
        'devolvido_em', v_s.devolvido_em
      )
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.cancelar_solicitacao_epi(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancelar_solicitacao_epi(UUID) TO authenticated;
