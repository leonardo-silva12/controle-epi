-- Exibe na retirada o motivo informado pelo TST e o preserva também no snapshot offline.
-- Nenhuma regra de periodicidade ou aceite é alterada.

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
    'voucher_manual', s.voucher_manual,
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
    'termo_texto', 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.'
  )
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  LEFT JOIN public.solicitacoes_epi s ON s.id = r.solicitacao_id
  WHERE r.id = _retirada_id;
$$;

REVOKE ALL ON FUNCTION mcm_private.montar_snapshot_retirada(UUID) FROM PUBLIC, anon, authenticated;
