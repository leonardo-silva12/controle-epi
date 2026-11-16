-- Dashboard SMS - comparativo de custos entre colaboradores da mesma funcao e obra.
-- Somente SMS acessa os dados financeiros. TST e Almoxarife continuam sem acesso.
-- O indicador de custo por mes ativo NAO e calculado nesta fase porque a Central
-- ainda nao possui historico confiavel de inicio/fim do vinculo do colaborador na obra.

CREATE OR REPLACE FUNCTION public.obter_dashboard_sms_comparativo_funcao(
  _obra_id UUID,
  _funcao TEXT,
  _inicio TIMESTAMPTZ,
  _fim TIMESTAMPTZ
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

  IF _obra_id IS NULL THEN
    RAISE EXCEPTION 'Obra obrigatoria para o comparativo por funcao.';
  END IF;

  IF NULLIF(btrim(COALESCE(_funcao, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Funcao obrigatoria para o comparativo.';
  END IF;

  IF _inicio IS NULL OR _fim IS NULL OR _fim <= _inicio THEN
    RAISE EXCEPTION 'Periodo invalido para o comparativo.';
  END IF;

  WITH pessoas AS MATERIALIZED (
    SELECT
      c.id AS colaborador_id,
      c.nome AS colaborador,
      c.funcao
    FROM public.colaboradores c
    WHERE c.ativo = true
      AND c.obra_id = _obra_id
      AND lower(btrim(COALESCE(c.funcao, ''))) = lower(btrim(_funcao))
  ),
  base AS MATERIALIZED (
    SELECT
      r.id AS retirada_id,
      r.data_retirada,
      r.colaborador_id,
      ri.id AS retirada_item_id,
      COALESCE(NULLIF(btrim(ri.codigo_item), ''), 'SEM-CODIGO') AS codigo_item,
      ri.descricao_item AS epi,
      ri.quantidade,
      ric.status AS prazo_status,
      custo.valor_total,
      si.motivo
    FROM public.retiradas r
    JOIN pessoas p ON p.colaborador_id = r.colaborador_id
    JOIN public.retirada_itens ri ON ri.retirada_id = r.id
    LEFT JOIN public.retirada_item_controle ric ON ric.retirada_item_id = ri.id
    LEFT JOIN public.retirada_item_custos custo ON custo.retirada_item_id = ri.id
    LEFT JOIN public.solicitacao_epi_itens si
      ON si.solicitacao_id = r.solicitacao_id
     AND btrim(si.codigo_item) = btrim(COALESCE(ri.codigo_item, ''))
    WHERE r.status = 'CONCLUIDA'
      AND r.obra_id = _obra_id
      AND r.data_retirada >= _inicio
      AND r.data_retirada < _fim
  ),
  por_colaborador AS MATERIALIZED (
    SELECT
      p.colaborador_id,
      p.colaborador,
      COALESCE(SUM(b.valor_total), 0)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(b.valor_total) FILTER (WHERE b.prazo_status = 'ANTECIPADA'), 0)::NUMERIC(14,2) AS custo_antecipado,
      COUNT(DISTINCT b.retirada_id)::BIGINT AS retiradas_total,
      COUNT(DISTINCT b.retirada_id) FILTER (WHERE b.prazo_status = 'ANTECIPADA')::BIGINT AS retiradas_antecipadas,
      COUNT(b.retirada_item_id) FILTER (WHERE b.valor_total IS NOT NULL)::BIGINT AS itens_com_custo,
      COUNT(b.retirada_item_id) FILTER (WHERE b.valor_total IS NULL)::BIGINT AS itens_sem_custo
    FROM pessoas p
    LEFT JOIN base b ON b.colaborador_id = p.colaborador_id
    GROUP BY p.colaborador_id, p.colaborador
  ),
  estatisticas AS (
    SELECT
      COUNT(*)::BIGINT AS colaboradores_total,
      COALESCE(SUM(custo_total), 0)::NUMERIC(14,2) AS custo_total_funcao,
      COALESCE(
        percentile_cont(0.5) WITHIN GROUP (ORDER BY custo_total::DOUBLE PRECISION)
          FILTER (WHERE itens_com_custo > 0),
        0
      )::NUMERIC(14,2) AS mediana_custo
    FROM por_colaborador
  ),
  por_epi AS (
    SELECT
      b.colaborador_id,
      b.codigo_item,
      b.epi,
      SUM(b.quantidade)::NUMERIC(14,3) AS quantidade,
      COALESCE(SUM(b.valor_total), 0)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(b.valor_total) FILTER (WHERE b.prazo_status = 'ANTECIPADA'), 0)::NUMERIC(14,2) AS custo_antecipado
    FROM base b
    GROUP BY b.colaborador_id, b.codigo_item, b.epi
  ),
  por_motivo AS (
    SELECT
      b.colaborador_id,
      COALESCE(b.motivo, 'SEM_MOTIVO') AS motivo,
      COUNT(*)::BIGINT AS itens_antecipados,
      COALESCE(SUM(b.valor_total), 0)::NUMERIC(14,2) AS custo_antecipado
    FROM base b
    WHERE b.prazo_status = 'ANTECIPADA'
    GROUP BY b.colaborador_id, COALESCE(b.motivo, 'SEM_MOTIVO')
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'obra_id', _obra_id,
      'obra', COALESCE((SELECT o.nome FROM public.obras o WHERE o.id = _obra_id), ''),
      'funcao', btrim(_funcao),
      'colaboradores_total', e.colaboradores_total,
      'custo_total_funcao', e.custo_total_funcao,
      'mediana_custo', e.mediana_custo,
      'custo_mes_ativo_disponivel', false
    ),
    'colaboradores', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'colaborador_id', pc.colaborador_id,
          'colaborador', pc.colaborador,
          'custo_total', pc.custo_total,
          'custo_antecipado', pc.custo_antecipado,
          'retiradas_total', pc.retiradas_total,
          'retiradas_antecipadas', pc.retiradas_antecipadas,
          'percentual_antecipadas', CASE
            WHEN pc.retiradas_total = 0 THEN 0
            ELSE ROUND((pc.retiradas_antecipadas::NUMERIC * 100) / pc.retiradas_total, 1)
          END,
          'itens_com_custo', pc.itens_com_custo,
          'itens_sem_custo', pc.itens_sem_custo,
          'diferenca_mediana', (pc.custo_total - e.mediana_custo)::NUMERIC(14,2)
        )
        ORDER BY pc.custo_total DESC, pc.colaborador
      )
      FROM por_colaborador pc
    ), '[]'::jsonb),
    'epis', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'colaborador_id', pe.colaborador_id,
          'codigo_item', pe.codigo_item,
          'epi', pe.epi,
          'quantidade', pe.quantidade,
          'custo_total', pe.custo_total,
          'custo_antecipado', pe.custo_antecipado
        )
        ORDER BY pe.colaborador_id, pe.custo_total DESC, pe.epi
      )
      FROM por_epi pe
    ), '[]'::jsonb),
    'motivos_antecipacao', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'colaborador_id', pm.colaborador_id,
          'motivo', pm.motivo,
          'itens_antecipados', pm.itens_antecipados,
          'custo_antecipado', pm.custo_antecipado
        )
        ORDER BY pm.colaborador_id, pm.itens_antecipados DESC, pm.motivo
      )
      FROM por_motivo pm
    ), '[]'::jsonb)
  )
  INTO v_resultado
  FROM estatisticas e;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object(
      'obra_id', _obra_id,
      'obra', '',
      'funcao', btrim(_funcao),
      'colaboradores_total', 0,
      'custo_total_funcao', 0,
      'mediana_custo', 0,
      'custo_mes_ativo_disponivel', false
    ),
    'colaboradores', '[]'::jsonb,
    'epis', '[]'::jsonb,
    'motivos_antecipacao', '[]'::jsonb
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.obter_dashboard_sms_comparativo_funcao(UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_comparativo_funcao(UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
