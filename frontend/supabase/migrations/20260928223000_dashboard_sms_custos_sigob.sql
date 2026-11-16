-- Dashboard SMS - custos de EPI recebidos do SIGOB.
-- Regra de seguranca: custos ficam em tabela separada e somente o perfil tecnico
-- QSMS_ADMIN (exibido na interface como SMS) ou service_role pode acessa-los.
-- TST e Almoxarife continuam sem acesso aos valores financeiros.

CREATE TABLE IF NOT EXISTS public.retirada_item_custos (
  retirada_item_id UUID PRIMARY KEY REFERENCES public.retirada_itens(id) ON DELETE CASCADE,
  valor_unitario NUMERIC(14,4) NOT NULL CHECK (valor_unitario >= 0),
  valor_total NUMERIC(14,2) NOT NULL CHECK (valor_total >= 0),
  moeda TEXT NOT NULL DEFAULT 'BRL' CHECK (char_length(moeda) = 3),
  fonte TEXT NOT NULL DEFAULT 'SIGOB',
  referencia_sigob TEXT,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.retirada_item_custos IS
  'Snapshot financeiro do item da retirada. Valores recebidos do SIGOB e restritos ao perfil SMS.';

ALTER TABLE public.retirada_item_custos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.retirada_item_custos FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.retirada_item_custos TO service_role;

-- Nenhum perfil autenticado consulta a tabela financeira diretamente.
-- O SMS recebe somente as agregacoes expostas pela RPC protegida abaixo.
DROP POLICY IF EXISTS "retirada_item_custos_sms_select" ON public.retirada_item_custos;

CREATE OR REPLACE FUNCTION public.obter_dashboard_sms_custos(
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

  IF _inicio IS NULL OR _fim IS NULL OR _fim <= _inicio THEN
    RAISE EXCEPTION 'Periodo invalido para o dashboard.';
  END IF;

  WITH base AS MATERIALIZED (
    SELECT
      r.id AS retirada_id,
      r.obra_id,
      o.nome AS obra_nome,
      r.colaborador_id,
      c.nome AS colaborador_nome,
      ri.id AS item_id,
      ri.codigo_item,
      ri.descricao_item,
      ri.quantidade,
      ric.status AS prazo_status,
      custo.valor_unitario,
      custo.valor_total
    FROM public.retiradas r
    JOIN public.obras o ON o.id = r.obra_id
    JOIN public.colaboradores c ON c.id = r.colaborador_id
    JOIN public.retirada_itens ri ON ri.retirada_id = r.id
    LEFT JOIN public.retirada_item_controle ric ON ric.retirada_item_id = ri.id
    LEFT JOIN public.retirada_item_custos custo ON custo.retirada_item_id = ri.id
    WHERE r.status = 'CONCLUIDA'
      AND r.data_retirada >= _inicio
      AND r.data_retirada < _fim
      AND (_obra_id IS NULL OR r.obra_id = _obra_id)
  ),
  resumo AS (
    SELECT
      COALESCE(SUM(valor_total), 0)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(valor_total) FILTER (WHERE prazo_status = 'ANTECIPADA'), 0)::NUMERIC(14,2) AS custo_antecipado,
      COUNT(DISTINCT retirada_id)::BIGINT AS retiradas_total,
      (COUNT(DISTINCT retirada_id) FILTER (WHERE prazo_status = 'ANTECIPADA'))::BIGINT AS retiradas_antecipadas,
      (COUNT(*) FILTER (WHERE valor_total IS NULL))::BIGINT AS itens_sem_custo
    FROM base
  ),
  por_obra AS (
    SELECT
      obra_id,
      obra_nome AS obra,
      SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base
    WHERE valor_total IS NOT NULL
    GROUP BY obra_id, obra_nome
    ORDER BY custo DESC, obra_nome
  ),
  por_colaborador AS (
    SELECT
      colaborador_id,
      colaborador_nome AS colaborador,
      SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base
    WHERE valor_total IS NOT NULL
    GROUP BY colaborador_id, colaborador_nome
    ORDER BY custo DESC, colaborador_nome
    LIMIT 10
  ),
  por_prazo AS (
    SELECT
      CASE
        WHEN prazo_status = 'ANTECIPADA' THEN 'Antecipado'
        WHEN prazo_status = 'SEM_REGRA' OR prazo_status IS NULL THEN 'Sem regra'
        ELSE 'Dentro da regra'
      END AS categoria,
      SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base
    WHERE valor_total IS NOT NULL
    GROUP BY 1
    ORDER BY custo DESC
  ),
  por_epi AS (
    SELECT
      COALESCE(codigo_item, 'SEM-CODIGO') AS codigo_item,
      descricao_item AS epi,
      SUM(quantidade)::NUMERIC(14,3) AS quantidade,
      SUM(valor_total)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(valor_total) FILTER (WHERE prazo_status = 'ANTECIPADA'), 0)::NUMERIC(14,2) AS custo_antecipado
    FROM base
    WHERE valor_total IS NOT NULL
    GROUP BY COALESCE(codigo_item, 'SEM-CODIGO'), descricao_item
    ORDER BY custo_total DESC, descricao_item
    LIMIT 10
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'custo_total', r.custo_total,
      'custo_antecipado', r.custo_antecipado,
      'retiradas_total', r.retiradas_total,
      'retiradas_antecipadas', r.retiradas_antecipadas,
      'percentual_antecipadas', CASE
        WHEN r.retiradas_total = 0 THEN 0
        ELSE ROUND((r.retiradas_antecipadas::NUMERIC * 100) / r.retiradas_total, 1)
      END,
      'itens_sem_custo', r.itens_sem_custo
    ),
    'custo_por_obra', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.obra) FROM por_obra x), '[]'::jsonb),
    'top_colaboradores', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.colaborador) FROM por_colaborador x), '[]'::jsonb),
    'custo_por_prazo', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.categoria) FROM por_prazo x), '[]'::jsonb),
    'top_epis', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo_total DESC, x.epi) FROM por_epi x), '[]'::jsonb)
  )
  INTO v_resultado
  FROM resumo r;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object(
      'custo_total', 0,
      'custo_antecipado', 0,
      'retiradas_total', 0,
      'retiradas_antecipadas', 0,
      'percentual_antecipadas', 0,
      'itens_sem_custo', 0
    ),
    'custo_por_obra', '[]'::jsonb,
    'top_colaboradores', '[]'::jsonb,
    'custo_por_prazo', '[]'::jsonb,
    'top_epis', '[]'::jsonb
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.obter_dashboard_sms_custos(TIMESTAMPTZ, TIMESTAMPTZ, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_custos(TIMESTAMPTZ, TIMESTAMPTZ, UUID) TO authenticated;
