-- Etapa 1 - Central de EPIs MCM
-- 1) Perfil Gestor - Obra com acesso financeiro somente as obras vinculadas.
-- 2) Estrutura de sincronizacao automatica de acessos por Folha do Apdata.
-- 3) Vinculos manuais passam a coexistir com os vinculos automaticos do Apdata.

ALTER TYPE public.perfil_tipo ADD VALUE IF NOT EXISTS 'GESTOR_OBRA';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS re_apdata TEXT,
  ADD COLUMN IF NOT EXISTS apdata_sync_em TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_re_apdata_unique
  ON public.profiles (lower(btrim(re_apdata)))
  WHERE re_apdata IS NOT NULL AND btrim(re_apdata) <> '';

COMMENT ON COLUMN public.profiles.re_apdata IS
  'R.E./identificador do usuario no Apdata usado para sincronizar automaticamente sua Folha/obra.';
COMMENT ON COLUMN public.profiles.apdata_sync_em IS
  'Data/hora da ultima sincronizacao de acesso do usuario recebida do Apdata.';

ALTER TABLE public.obras
  ADD COLUMN IF NOT EXISTS folha_apdata TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_obras_folha_apdata_unique
  ON public.obras (lower(btrim(folha_apdata)))
  WHERE folha_apdata IS NOT NULL AND btrim(folha_apdata) <> '';

COMMENT ON COLUMN public.obras.folha_apdata IS
  'Nome/codigo da Folha no Apdata que corresponde a esta obra na Central de EPIs.';

ALTER TABLE public.usuarios_obras
  ADD COLUMN IF NOT EXISTS origem_acesso TEXT NOT NULL DEFAULT 'MANUAL',
  ADD COLUMN IF NOT EXISTS sincronizado_em TIMESTAMPTZ;

ALTER TABLE public.usuarios_obras
  DROP CONSTRAINT IF EXISTS usuarios_obras_usuario_id_obra_id_key;

ALTER TABLE public.usuarios_obras
  DROP CONSTRAINT IF EXISTS usuarios_obras_origem_acesso_check;

ALTER TABLE public.usuarios_obras
  ADD CONSTRAINT usuarios_obras_origem_acesso_check
  CHECK (origem_acesso IN ('MANUAL', 'APDATA'));

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_obras_usuario_obra_origem
  ON public.usuarios_obras (usuario_id, obra_id, origem_acesso);

COMMENT ON COLUMN public.usuarios_obras.origem_acesso IS
  'MANUAL = excecao/adicional configurado pelo SMS; APDATA = vinculo automatico sincronizado pela Folha do Apdata.';

CREATE OR REPLACE FUNCTION public.is_gestor_obra()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.perfil::text = 'GESTOR_OBRA'
      AND p.ativo = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_gestor_obra() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_gestor_obra() TO authenticated;

-- O helper operacional continua restrito a SMS, TST e Almoxarife.
-- Assim, o Gestor - Obra NAO herda acesso as tabelas operacionais apenas por
-- estar vinculado a uma obra. Ele recebe somente agregacoes financeiras pelas RPCs abaixo.
CREATE OR REPLACE FUNCTION public.tem_acesso_obra(_obra_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_qsms_admin() OR EXISTS (
    SELECT 1
    FROM public.usuarios_obras uo
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE uo.usuario_id = auth.uid()
      AND uo.obra_id = _obra_id
      AND p.ativo = true
      AND p.perfil::text IN ('TST', 'ALMOXARIFE')
  );
$$;

CREATE OR REPLACE FUNCTION public.tem_acesso_dashboard_obra(_obra_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_qsms_admin() OR EXISTS (
    SELECT 1
    FROM public.usuarios_obras uo
    JOIN public.profiles p ON p.id = auth.uid()
    WHERE uo.usuario_id = auth.uid()
      AND uo.obra_id = _obra_id
      AND p.ativo = true
      AND p.perfil::text = 'GESTOR_OBRA'
  );
$$;

REVOKE ALL ON FUNCTION public.tem_acesso_dashboard_obra(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tem_acesso_dashboard_obra(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.pode_consultar_custos(_obra_id UUID DEFAULT NULL)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_qsms_admin()
    OR (
      public.is_gestor_obra()
      AND (
        _obra_id IS NULL
        OR public.tem_acesso_dashboard_obra(_obra_id)
      )
    );
$$;

REVOKE ALL ON FUNCTION public.pode_consultar_custos(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_consultar_custos(UUID) TO authenticated;

-- Metadados minimos para montar os filtros do Dashboard sem liberar ao Gestor
-- acesso direto as tabelas operacionais.
CREATE OR REPLACE FUNCTION public.listar_obras_dashboard_custos()
RETURNS TABLE(id UUID, nome TEXT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.id, o.nome
  FROM public.obras o
  WHERE o.ativo = true
    AND (public.is_qsms_admin() OR public.tem_acesso_dashboard_obra(o.id))
  ORDER BY o.nome;
$$;

CREATE OR REPLACE FUNCTION public.listar_funcoes_dashboard_custos(_obra_id UUID)
RETURNS TABLE(funcao TEXT)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _obra_id IS NULL OR NOT public.pode_consultar_custos(_obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para consultar esta obra.';
  END IF;

  RETURN QUERY
  SELECT DISTINCT btrim(c.funcao) AS funcao
  FROM public.colaboradores c
  WHERE c.ativo = true
    AND c.obra_id = _obra_id
    AND NULLIF(btrim(COALESCE(c.funcao, '')), '') IS NOT NULL
  ORDER BY 1;
END;
$$;

REVOKE ALL ON FUNCTION public.listar_obras_dashboard_custos() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.listar_funcoes_dashboard_custos(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listar_obras_dashboard_custos() TO authenticated;
GRANT EXECUTE ON FUNCTION public.listar_funcoes_dashboard_custos(UUID) TO authenticated;

-- Chamado exclusivamente pela integracao da TI/Apdata. Substitui apenas os
-- vinculos de origem APDATA e preserva eventuais acessos MANUAIS adicionais.
CREATE OR REPLACE FUNCTION public.sincronizar_acessos_apdata(
  _re_apdata TEXT,
  _folhas_apdata TEXT[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_usuario_id UUID;
  v_total INTEGER := 0;
  v_folhas_nao_mapeadas TEXT[] := ARRAY[]::TEXT[];
BEGIN
  IF NULLIF(btrim(COALESCE(_re_apdata, '')), '') IS NULL THEN
    RAISE EXCEPTION 'R.E. Apdata obrigatorio.';
  END IF;

  SELECT p.id
    INTO v_usuario_id
  FROM public.profiles p
  WHERE lower(btrim(COALESCE(p.re_apdata, ''))) = lower(btrim(_re_apdata))
  LIMIT 1;

  IF v_usuario_id IS NULL THEN
    RAISE EXCEPTION 'Nenhum usuario da Central esta vinculado ao R.E. Apdata informado.';
  END IF;

  DELETE FROM public.usuarios_obras
  WHERE usuario_id = v_usuario_id
    AND origem_acesso = 'APDATA';

  WITH solicitadas AS (
    SELECT DISTINCT btrim(valor) AS folha
    FROM unnest(COALESCE(_folhas_apdata, ARRAY[]::TEXT[])) AS valor
    WHERE NULLIF(btrim(valor), '') IS NOT NULL
  ), mapeadas AS (
    SELECT DISTINCT o.id AS obra_id, s.folha
    FROM solicitadas s
    JOIN public.obras o
      ON lower(btrim(COALESCE(o.folha_apdata, ''))) = lower(s.folha)
     AND o.ativo = true
  ), inseridas AS (
    INSERT INTO public.usuarios_obras (usuario_id, obra_id, origem_acesso, sincronizado_em)
    SELECT v_usuario_id, m.obra_id, 'APDATA', now()
    FROM mapeadas m
    ON CONFLICT (usuario_id, obra_id, origem_acesso)
    DO UPDATE SET sincronizado_em = EXCLUDED.sincronizado_em
    RETURNING obra_id
  )
  SELECT COUNT(*) INTO v_total FROM inseridas;

  SELECT COALESCE(array_agg(s.folha ORDER BY s.folha), ARRAY[]::TEXT[])
    INTO v_folhas_nao_mapeadas
  FROM (
    SELECT DISTINCT btrim(valor) AS folha
    FROM unnest(COALESCE(_folhas_apdata, ARRAY[]::TEXT[])) AS valor
    WHERE NULLIF(btrim(valor), '') IS NOT NULL
  ) s
  WHERE NOT EXISTS (
    SELECT 1
    FROM public.obras o
    WHERE o.ativo = true
      AND lower(btrim(COALESCE(o.folha_apdata, ''))) = lower(s.folha)
  );

  UPDATE public.profiles
  SET apdata_sync_em = now()
  WHERE id = v_usuario_id;

  RETURN jsonb_build_object(
    'usuario_id', v_usuario_id,
    'vinculos_apdata', v_total,
    'folhas_nao_mapeadas', to_jsonb(v_folhas_nao_mapeadas),
    'sincronizado_em', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.sincronizar_acessos_apdata(TEXT, TEXT[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sincronizar_acessos_apdata(TEXT, TEXT[]) TO service_role;

-- Dashboard: SMS enxerga todas as obras. Gestor - Obra enxerga somente as
-- obras a que tem acesso em usuarios_obras, sejam APDATA ou MANUAL.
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
  IF NOT public.pode_consultar_custos(_obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para consultar os indicadores financeiros desta obra.';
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
      AND (public.is_qsms_admin() OR public.tem_acesso_dashboard_obra(r.obra_id))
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
    SELECT obra_id, obra_nome AS obra, SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base WHERE valor_total IS NOT NULL
    GROUP BY obra_id, obra_nome
    ORDER BY custo DESC, obra_nome
  ),
  por_colaborador AS (
    SELECT colaborador_id, colaborador_nome AS colaborador, SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base WHERE valor_total IS NOT NULL
    GROUP BY colaborador_id, colaborador_nome
    ORDER BY custo DESC, colaborador_nome
    LIMIT 10
  ),
  por_prazo AS (
    SELECT CASE
      WHEN prazo_status = 'ANTECIPADA' THEN 'Antecipado'
      WHEN prazo_status = 'SEM_REGRA' OR prazo_status IS NULL THEN 'Sem regra'
      ELSE 'Dentro da regra'
    END AS categoria,
    SUM(valor_total)::NUMERIC(14,2) AS custo
    FROM base WHERE valor_total IS NOT NULL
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
      'percentual_antecipadas', CASE WHEN r.retiradas_total = 0 THEN 0 ELSE ROUND((r.retiradas_antecipadas::NUMERIC * 100) / r.retiradas_total, 1) END,
      'itens_sem_custo', r.itens_sem_custo
    ),
    'custo_por_obra', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.obra) FROM por_obra x), '[]'::jsonb),
    'top_colaboradores', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.colaborador) FROM por_colaborador x), '[]'::jsonb),
    'custo_por_prazo', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo DESC, x.categoria) FROM por_prazo x), '[]'::jsonb),
    'top_epis', COALESCE((SELECT jsonb_agg(to_jsonb(x) ORDER BY x.custo_total DESC, x.epi) FROM por_epi x), '[]'::jsonb)
  ) INTO v_resultado FROM resumo r;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object('custo_total',0,'custo_antecipado',0,'retiradas_total',0,'retiradas_antecipadas',0,'percentual_antecipadas',0,'itens_sem_custo',0),
    'custo_por_obra','[]'::jsonb,'top_colaboradores','[]'::jsonb,'custo_por_prazo','[]'::jsonb,'top_epis','[]'::jsonb
  ));
END;
$$;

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
  IF NOT public.pode_consultar_custos(_obra_id) THEN
    RAISE EXCEPTION 'Usuario sem permissao para consultar os indicadores financeiros desta obra.';
  END IF;
  IF _colaborador_id IS NULL THEN RAISE EXCEPTION 'Colaborador obrigatorio.'; END IF;
  IF _inicio IS NULL OR _fim IS NULL OR _fim <= _inicio THEN RAISE EXCEPTION 'Periodo invalido para o dashboard.'; END IF;

  WITH base AS MATERIALIZED (
    SELECT
      r.id AS retirada_id, r.data_retirada, r.obra_id, o.nome AS obra,
      r.colaborador_id, c.nome AS colaborador, ri.id AS retirada_item_id,
      ri.codigo_item, ri.descricao_item AS epi, ri.quantidade, ri.unidade,
      ric.status AS prazo_status, custo.valor_total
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
      AND (public.is_qsms_admin() OR public.tem_acesso_dashboard_obra(r.obra_id))
  ), resumo AS (
    SELECT _colaborador_id AS colaborador_id, COALESCE(MAX(colaborador), '') AS colaborador,
      COALESCE(SUM(valor_total), 0)::NUMERIC(14,2) AS custo_total,
      COUNT(DISTINCT retirada_id)::BIGINT AS retiradas_total,
      COUNT(*)::BIGINT AS itens_total
    FROM base
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'colaborador_id', resumo.colaborador_id, 'colaborador', resumo.colaborador,
      'custo_total', resumo.custo_total, 'retiradas_total', resumo.retiradas_total, 'itens_total', resumo.itens_total
    ),
    'retiradas', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'retirada_id', b.retirada_id, 'data_retirada', b.data_retirada, 'obra', b.obra,
      'codigo_item', b.codigo_item, 'epi', b.epi, 'quantidade', b.quantidade,
      'unidade', b.unidade, 'prazo_status', b.prazo_status, 'valor_total', b.valor_total
    ) ORDER BY b.data_retirada DESC, b.epi) FROM base b), '[]'::jsonb)
  ) INTO v_resultado FROM resumo;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object('colaborador_id',_colaborador_id,'colaborador','','custo_total',0,'retiradas_total',0,'itens_total',0),
    'retiradas','[]'::jsonb
  ));
END;
$$;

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
  IF _obra_id IS NULL THEN RAISE EXCEPTION 'Obra obrigatoria para o comparativo por funcao.'; END IF;
  IF NOT public.pode_consultar_custos(_obra_id) THEN RAISE EXCEPTION 'Usuario sem permissao para consultar esta obra.'; END IF;
  IF NULLIF(btrim(COALESCE(_funcao, '')), '') IS NULL THEN RAISE EXCEPTION 'Funcao obrigatoria para o comparativo.'; END IF;
  IF _inicio IS NULL OR _fim IS NULL OR _fim <= _inicio THEN RAISE EXCEPTION 'Periodo invalido para o comparativo.'; END IF;

  WITH pessoas AS MATERIALIZED (
    SELECT c.id AS colaborador_id, c.nome AS colaborador, c.funcao
    FROM public.colaboradores c
    WHERE c.ativo = true
      AND c.obra_id = _obra_id
      AND public.tem_acesso_dashboard_obra(c.obra_id)
      AND lower(btrim(COALESCE(c.funcao, ''))) = lower(btrim(_funcao))
  ), base AS MATERIALIZED (
    SELECT r.id AS retirada_id, r.data_retirada, r.colaborador_id,
      ri.id AS retirada_item_id,
      COALESCE(NULLIF(btrim(ri.codigo_item), ''), 'SEM-CODIGO') AS codigo_item,
      ri.descricao_item AS epi, ri.quantidade, ric.status AS prazo_status,
      custo.valor_total, si.motivo
    FROM public.retiradas r
    JOIN pessoas p ON p.colaborador_id = r.colaborador_id
    JOIN public.retirada_itens ri ON ri.retirada_id = r.id
    LEFT JOIN public.retirada_item_controle ric ON ric.retirada_item_id = ri.id
    LEFT JOIN public.retirada_item_custos custo ON custo.retirada_item_id = ri.id
    LEFT JOIN public.solicitacao_epi_itens si
      ON si.solicitacao_id = r.solicitacao_id
     AND btrim(si.codigo_item) = btrim(COALESCE(ri.codigo_item, ''))
    WHERE r.status = 'CONCLUIDA' AND r.obra_id = _obra_id
      AND r.data_retirada >= _inicio AND r.data_retirada < _fim
  ), por_colaborador AS MATERIALIZED (
    SELECT p.colaborador_id, p.colaborador,
      COALESCE(SUM(b.valor_total),0)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(b.valor_total) FILTER (WHERE b.prazo_status='ANTECIPADA'),0)::NUMERIC(14,2) AS custo_antecipado,
      COUNT(DISTINCT b.retirada_id)::BIGINT AS retiradas_total,
      COUNT(DISTINCT b.retirada_id) FILTER (WHERE b.prazo_status='ANTECIPADA')::BIGINT AS retiradas_antecipadas,
      COUNT(b.retirada_item_id) FILTER (WHERE b.valor_total IS NOT NULL)::BIGINT AS itens_com_custo,
      COUNT(b.retirada_item_id) FILTER (WHERE b.valor_total IS NULL)::BIGINT AS itens_sem_custo
    FROM pessoas p LEFT JOIN base b ON b.colaborador_id=p.colaborador_id
    GROUP BY p.colaborador_id,p.colaborador
  ), estatisticas AS (
    SELECT COUNT(*)::BIGINT AS colaboradores_total,
      COALESCE(SUM(custo_total),0)::NUMERIC(14,2) AS custo_total_funcao,
      COALESCE(percentile_cont(0.5) WITHIN GROUP (ORDER BY custo_total::DOUBLE PRECISION) FILTER (WHERE itens_com_custo>0),0)::NUMERIC(14,2) AS mediana_custo
    FROM por_colaborador
  ), por_epi AS (
    SELECT b.colaborador_id,b.codigo_item,b.epi,SUM(b.quantidade)::NUMERIC(14,3) AS quantidade,
      COALESCE(SUM(b.valor_total),0)::NUMERIC(14,2) AS custo_total,
      COALESCE(SUM(b.valor_total) FILTER (WHERE b.prazo_status='ANTECIPADA'),0)::NUMERIC(14,2) AS custo_antecipado
    FROM base b GROUP BY b.colaborador_id,b.codigo_item,b.epi
  ), por_motivo AS (
    SELECT b.colaborador_id,COALESCE(b.motivo,'SEM_MOTIVO') AS motivo,COUNT(*)::BIGINT AS itens_antecipados,
      COALESCE(SUM(b.valor_total),0)::NUMERIC(14,2) AS custo_antecipado
    FROM base b WHERE b.prazo_status='ANTECIPADA'
    GROUP BY b.colaborador_id,COALESCE(b.motivo,'SEM_MOTIVO')
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'obra_id',_obra_id,'obra',COALESCE((SELECT o.nome FROM public.obras o WHERE o.id=_obra_id),''),
      'funcao',btrim(_funcao),'colaboradores_total',e.colaboradores_total,
      'custo_total_funcao',e.custo_total_funcao,'mediana_custo',e.mediana_custo,'custo_mes_ativo_disponivel',false
    ),
    'colaboradores',COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'colaborador_id',pc.colaborador_id,'colaborador',pc.colaborador,'custo_total',pc.custo_total,
      'custo_antecipado',pc.custo_antecipado,'retiradas_total',pc.retiradas_total,
      'retiradas_antecipadas',pc.retiradas_antecipadas,
      'percentual_antecipadas',CASE WHEN pc.retiradas_total=0 THEN 0 ELSE ROUND((pc.retiradas_antecipadas::NUMERIC*100)/pc.retiradas_total,1) END,
      'itens_com_custo',pc.itens_com_custo,'itens_sem_custo',pc.itens_sem_custo,
      'diferenca_mediana',(pc.custo_total-e.mediana_custo)::NUMERIC(14,2)
    ) ORDER BY pc.custo_total DESC,pc.colaborador) FROM por_colaborador pc),'[]'::jsonb),
    'epis',COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'colaborador_id',pe.colaborador_id,'codigo_item',pe.codigo_item,'epi',pe.epi,'quantidade',pe.quantidade,
      'custo_total',pe.custo_total,'custo_antecipado',pe.custo_antecipado
    ) ORDER BY pe.colaborador_id,pe.custo_total DESC,pe.epi) FROM por_epi pe),'[]'::jsonb),
    'motivos_antecipacao',COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'colaborador_id',pm.colaborador_id,'motivo',pm.motivo,'itens_antecipados',pm.itens_antecipados,'custo_antecipado',pm.custo_antecipado
    ) ORDER BY pm.colaborador_id,pm.itens_antecipados DESC,pm.motivo) FROM por_motivo pm),'[]'::jsonb)
  ) INTO v_resultado FROM estatisticas e;

  RETURN COALESCE(v_resultado,jsonb_build_object(
    'resumo',jsonb_build_object('obra_id',_obra_id,'obra','','funcao',btrim(_funcao),'colaboradores_total',0,'custo_total_funcao',0,'mediana_custo',0,'custo_mes_ativo_disponivel',false),
    'colaboradores','[]'::jsonb,'epis','[]'::jsonb,'motivos_antecipacao','[]'::jsonb
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.obter_dashboard_sms_custos(TIMESTAMPTZ, TIMESTAMPTZ, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.obter_dashboard_sms_colaborador(UUID, TIMESTAMPTZ, TIMESTAMPTZ, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.obter_dashboard_sms_comparativo_funcao(UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_custos(TIMESTAMPTZ, TIMESTAMPTZ, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_colaborador(UUID, TIMESTAMPTZ, TIMESTAMPTZ, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_dashboard_sms_comparativo_funcao(UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
