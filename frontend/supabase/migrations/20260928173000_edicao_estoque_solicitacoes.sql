-- Ajustes no fluxo de solicitacoes:
-- 1) TST/QSMS podem editar solicitacoes digitais antes do atendimento.
-- 2) Almoxarife pode sinalizar indisponibilidade de estoque sem cancelar a solicitacao.
-- 3) Quando o estoque estiver regularizado, a solicitacao volta para a fila pendente.

ALTER TABLE public.solicitacoes_epi
  DROP CONSTRAINT IF EXISTS solicitacoes_epi_status_check;

ALTER TABLE public.solicitacoes_epi
  ADD CONSTRAINT solicitacoes_epi_status_check
  CHECK (status IN ('PENDENTE', 'AGUARDANDO_ESTOQUE', 'EM_ATENDIMENTO', 'CONCLUIDA', 'CANCELADA'));

ALTER TABLE public.solicitacoes_epi
  ADD COLUMN IF NOT EXISTS estoque_observacao TEXT,
  ADD COLUMN IF NOT EXISTS estoque_atualizado_em TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS estoque_atualizado_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.solicitacao_epi_itens
  ADD COLUMN IF NOT EXISTS indisponivel_estoque BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS estoque_observacao TEXT;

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

    IF v_codigo = '' OR v_qtd <= 0 THEN RAISE EXCEPTION 'Item de solicitacao invalido.'; END IF;
    IF v_motivo NOT IN ('PRIMEIRA_ENTREGA','DESGASTE_NATURAL','DANIFICADO','PERDA','CONTAMINACAO','TROCA_FUNCAO_ATIVIDADE','OUTRO') THEN
      RAISE EXCEPTION 'Motivo de solicitacao invalido.';
    END IF;

    SELECT * INTO v_epi
    FROM public.epi_periodicidades
    WHERE codigo_item = v_codigo AND ativo = true;
    IF NOT FOUND THEN RAISE EXCEPTION 'EPI % nao encontrado na tabela de periodicidade.', v_codigo; END IF;

    SELECT * INTO v_avaliacao
    FROM mcm_private.avaliar_periodicidade_epi(v_colaborador.id, v_colaborador.obra_id, v_codigo, now());

    INSERT INTO public.solicitacao_epi_itens (
      solicitacao_id, codigo_item, descricao_item, quantidade, unidade, motivo, observacao,
      prazo_status, severidade_aplicada, periodicidade_dias, retirada_anterior_em,
      retirada_permitida_em, dias_antecipacao, indisponivel_estoque, estoque_observacao
    ) VALUES (
      v_s.id, v_codigo, v_epi.descricao_item, v_qtd, 'UN', v_motivo, v_item_obs,
      v_avaliacao.prazo_status, v_avaliacao.severidade_aplicada, v_avaliacao.periodicidade_dias,
      v_avaliacao.retirada_anterior_em, v_avaliacao.retirada_permitida_em, v_avaliacao.dias_antecipacao,
      false, NULL
    );
  END LOOP;

  RETURN QUERY SELECT v_s.id, v_s.numero, 'PENDENTE'::TEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.atualizar_solicitacao_epi(UUID, UUID, JSONB, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atualizar_solicitacao_epi(UUID, UUID, JSONB, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.marcar_solicitacao_sem_estoque(
  _solicitacao_id UUID,
  _codigos_item TEXT[],
  _observacao TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_s public.solicitacoes_epi%ROWTYPE;
  v_total INTEGER;
  v_encontrados INTEGER;
BEGIN
  SELECT * INTO v_s
  FROM public.solicitacoes_epi
  WHERE id = _solicitacao_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;
  IF v_s.tipo <> 'DIGITAL' OR v_s.status NOT IN ('PENDENTE', 'AGUARDANDO_ESTOQUE') OR v_s.retirada_id IS NOT NULL THEN
    RAISE EXCEPTION 'Solicitacao indisponivel para apontamento de estoque.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) OR NOT public.tem_acesso_obra(v_s.obra_id) THEN
    RAISE EXCEPTION 'Almoxarife sem acesso a esta obra.';
  END IF;

  v_total := COALESCE(array_length(_codigos_item, 1), 0);
  IF v_total = 0 THEN RAISE EXCEPTION 'Selecione pelo menos um EPI sem estoque.'; END IF;

  SELECT COUNT(*) INTO v_encontrados
  FROM public.solicitacao_epi_itens i
  WHERE i.solicitacao_id = v_s.id AND i.codigo_item = ANY(_codigos_item);

  IF v_encontrados <> v_total THEN
    RAISE EXCEPTION 'Um ou mais EPIs informados nao pertencem a esta solicitacao.';
  END IF;

  UPDATE public.solicitacao_epi_itens
  SET indisponivel_estoque = codigo_item = ANY(_codigos_item),
      estoque_observacao = CASE WHEN codigo_item = ANY(_codigos_item) THEN NULLIF(btrim(_observacao), '') ELSE NULL END
  WHERE solicitacao_id = v_s.id;

  UPDATE public.solicitacoes_epi
  SET status = 'AGUARDANDO_ESTOQUE',
      estoque_observacao = NULLIF(btrim(_observacao), ''),
      estoque_atualizado_em = now(),
      estoque_atualizado_por = auth.uid(),
      atualizado_em = now()
  WHERE id = v_s.id;
END;
$$;

REVOKE ALL ON FUNCTION public.marcar_solicitacao_sem_estoque(UUID, TEXT[], TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.marcar_solicitacao_sem_estoque(UUID, TEXT[], TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.liberar_solicitacao_estoque(_solicitacao_id UUID)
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
  IF v_s.status <> 'AGUARDANDO_ESTOQUE' OR v_s.retirada_id IS NOT NULL THEN
    RAISE EXCEPTION 'Solicitacao nao esta aguardando estoque.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) OR NOT public.tem_acesso_obra(v_s.obra_id) THEN
    RAISE EXCEPTION 'Almoxarife sem acesso a esta obra.';
  END IF;

  UPDATE public.solicitacao_epi_itens
  SET indisponivel_estoque = false,
      estoque_observacao = NULL
  WHERE solicitacao_id = v_s.id;

  UPDATE public.solicitacoes_epi
  SET status = 'PENDENTE',
      estoque_atualizado_em = now(),
      estoque_atualizado_por = auth.uid(),
      atualizado_em = now()
  WHERE id = v_s.id;
END;
$$;

REVOKE ALL ON FUNCTION public.liberar_solicitacao_estoque(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.liberar_solicitacao_estoque(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.cancelar_solicitacao_epi(_solicitacao_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_s public.solicitacoes_epi%ROWTYPE;
BEGIN
  SELECT * INTO v_s FROM public.solicitacoes_epi WHERE id = _solicitacao_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Solicitacao nao encontrada.'; END IF;
  IF v_s.status NOT IN ('PENDENTE', 'AGUARDANDO_ESTOQUE') THEN
    RAISE EXCEPTION 'Somente solicitacoes ainda nao atendidas podem ser canceladas.';
  END IF;
  IF NOT public.is_qsms_admin() AND NOT (public.is_tst() AND v_s.criado_por = auth.uid()) THEN
    RAISE EXCEPTION 'Usuario sem permissao para cancelar esta solicitacao.';
  END IF;
  UPDATE public.solicitacoes_epi
  SET status = 'CANCELADA', atualizado_em = now()
  WHERE id = v_s.id;
END;
$$;

REVOKE ALL ON FUNCTION public.cancelar_solicitacao_epi(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancelar_solicitacao_epi(UUID) TO authenticated;
