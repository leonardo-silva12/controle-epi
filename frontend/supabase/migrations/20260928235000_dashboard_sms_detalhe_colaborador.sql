-- Dashboard SMS - detalhamento financeiro por colaborador.
-- A funcao preserva a mesma regra de seguranca do dashboard: somente SMS.
-- TST e Almoxarife nao recebem valores financeiros nem acesso direto a tabela de custos.

CREATE OR REPLACE FUNCTION public.obter_dashboard_sms_colaborador(
  _colaborador_id UUID,
  _inicio TIMESTAMPTZ,
  _fim TIMESTAMPTZ,
  _obra_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_resultado JSONB;
BEGIN
  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas SMS pode consultar indicadores financeiros.';
  END IF;

  IF _colaborador_id IS NULL THEN
    RAISE EXCEPTION 'Colaborador obrigatorio.';
  END IF;

  IF _inicio IS NULL OR _fim IS NULL OR _fim <= _inicio THEN
    RAISE EXCEPTION 'Periodo invalido para o dashboard.';
  END IF;

  WITH base AS MATERIALIZED (
    SELECT
      r.id AS retirada_id,
      r.data_retirada,
      r.obra_id,
      o.nome AS obra,
      r.colaborador_id,
      c.nome AS colaborador,
      ri.id AS retirada_item_id,
      ri.codigo_item,
      ri.descricao_item AS epi,
      ri.quantidade,
      ri.unidade,
      ric.status AS prazo_status,
      custo.valor_total
    FROM public.retiradas r
    JOIN public.obras o ON o.id = r.obra_id
    JOIN public.colaboradores c ON c.id = r.colaborador_id
    JOIN public.retirada_itens ri ON ri.retirada_id = r.id
    LEFT JOIN public.retirada_item_controle ric ON ric.retirada_item_id = ri.id
    LEFT JOIN public.retirada_item_custos custo ON custo.retirada_item_id = ri.id
    WHERE r.status = 'CONCLUIDA'
      AND r.colaborador_id = _colaborador_id
      AND r.data_retirada >= _inicio
      AND r.data_retirada < _fim
      AND (_obra_id IS NULL OR r.obra_id = _obra_id)
  ),
  resumo AS (
    SELECT
      _colaborador_id AS colaborador_id,
      COALESCE(MAX(colaborador), '') AS colaborador,
      COALESCE(SUM(valor_total), 0)::NUMERIC(14,2) AS custo_total,
      COUNT(DISTINCT retirada_id)::BIGINT AS retiradas_total,
      COUNT(*)::BIGINT AS itens_total
    FROM base
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'colaborador_id', resumo.colaborador_id,
      'colaborador', resumo.colaborador,
      'custo_total', resumo.custo_total,
      'retiradas_total', resumo.retiradas_total,
      'itens_total', resumo.itens_total
    ),
    'retiradas', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'retirada_id', b.retirada_id,
          'data_retirada', b.data_retirada,
          'obra', b.obra,
          'codigo_item', b.codigo_item,
          'epi', b.epi,
          'quantidade', b.quantidade,
          'unidade', b.unidade,
          'prazo_status', b.prazo_status,
          'valor_total', b.valor_total
        )
        ORDER BY b.data_retirada DESC, b.epi
      )
      FROM base b
    ), '[]'::jsonb)
  )
  INTO v_resultado
  FROM resumo;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object(
      'colaborador_id', _colaborador_id,
      'colaborador', '',
      'custo_total', 0,
      'retiradas_total', 0,
      'itens_total', 0
    ),
    'retiradas', '[]'::jsonb
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.obter_dashboard_sms_colaborador(UUID, TIMESTAMPTZ, TIMESTAMPTZ, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_colaborador(UUID, TIMESTAMPTZ, TIMESTAMPTZ, UUID) TO authenticated;
