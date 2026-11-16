-- Etapa 5 - PDF privado + envio real do Vale Desconto ao administrativo da obra.
-- A Central encerra sua responsabilidade quando o Vale nao abonado e encaminhado
-- ao contato administrativo recebido do Apdata.

ALTER TABLE public.vale_desconto_encaminhamentos
  ADD COLUMN IF NOT EXISTS pdf_storage_path TEXT,
  ADD COLUMN IF NOT EXISTS pdf_sha256 TEXT,
  ADD COLUMN IF NOT EXISTS pdf_gerado_em TIMESTAMPTZ;

COMMENT ON COLUMN public.vale_desconto_encaminhamentos.pdf_storage_path IS
  'Caminho privado do PDF exato gerado para o encaminhamento administrativo.';
COMMENT ON COLUMN public.vale_desconto_encaminhamentos.pdf_sha256 IS
  'SHA-256 do PDF gerado, para verificacao de integridade do documento encaminhado.';
COMMENT ON COLUMN public.vale_desconto_encaminhamentos.pdf_gerado_em IS
  'Data/hora de geracao do PDF do Vale Desconto.';

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('vales-desconto', 'vales-desconto', false, 5242880, ARRAY['application/pdf']::text[])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Acrescenta a data real da retirada ao snapshot utilizado no PDF/e-mail.
CREATE OR REPLACE FUNCTION mcm_private.snapshot_encaminhamento_vale(_vale_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
  SELECT jsonb_build_object(
    'vale_id', vd.id,
    'numero', vd.numero,
    'status', vd.status,
    'obra_id', vd.obra_id,
    'obra', vd.obra_nome,
    'colaborador_id', vd.colaborador_id,
    'colaborador', vd.colaborador_nome,
    're', vd.colaborador_re,
    'funcao', vd.colaborador_funcao,
    'retirada_id', vd.retirada_id,
    'data_retirada', r.data_retirada,
    'ciencia_colaborador_em', vd.ciencia_colaborador_em,
    'ciencia_metodo', vd.ciencia_metodo,
    'decisao', vd.decisao,
    'decisao_observacao', vd.decisao_observacao,
    'decisao_em', vd.decisao_em,
    'gestor_id', vd.gestor_id,
    'gestor', pg.nome,
    'almoxarife', pa.nome,
    'valor_total', COALESCE((
      SELECT SUM(vi.valor_total)
      FROM public.vale_desconto_itens vi
      WHERE vi.vale_id = vd.id
    ), 0),
    'itens', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'codigo_item', vi.codigo_item,
          'descricao_item', vi.descricao_item,
          'ca', vi.ca,
          'quantidade', vi.quantidade,
          'unidade', vi.unidade,
          'valor_unitario', vi.valor_unitario,
          'valor_total', vi.valor_total,
          'moeda', vi.moeda,
          'valor_fonte', vi.valor_fonte
        ) ORDER BY vi.criado_em, vi.id
      )
      FROM public.vale_desconto_itens vi
      WHERE vi.vale_id = vd.id
    ), '[]'::jsonb)
  )
  FROM public.vales_desconto vd
  LEFT JOIN public.retiradas r ON r.id = vd.retirada_id
  LEFT JOIN public.profiles pg ON pg.id = vd.gestor_id
  LEFT JOIN public.profiles pa ON pa.id = vd.almoxarife_id
  WHERE vd.id = _vale_id;
$$;

REVOKE ALL ON FUNCTION mcm_private.snapshot_encaminhamento_vale(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mcm_private.snapshot_encaminhamento_vale(UUID) TO service_role;

-- Wrapper exclusivo do backend para preparar a fila caso um Vale antigo ainda
-- nao tenha encaminhamento. O service_role continua sendo o unico executor.
CREATE OR REPLACE FUNCTION public.preparar_encaminhamento_vale_backend(_vale_id UUID)
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
  SELECT mcm_private.preparar_encaminhamento_vale(_vale_id);
$$;

REVOKE ALL ON FUNCTION public.preparar_encaminhamento_vale_backend(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.preparar_encaminhamento_vale_backend(UUID) TO service_role;

-- Mantem a decisao do Gestor objetiva: Abonar encerra; Nao abonar prepara o
-- encaminhamento ao administrativo. Nenhuma etapa posterior de outros setores
-- e controlada por esta aplicacao.
CREATE OR REPLACE FUNCTION public.decidir_vale_desconto(
  _vale_id UUID,
  _decisao TEXT,
  _observacao TEXT DEFAULT NULL
)
RETURNS TABLE (vale_id UUID, status TEXT, decisao_em TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_vale public.vales_desconto%ROWTYPE;
  v_status TEXT;
  v_decisao_em TIMESTAMPTZ := now();
BEGIN
  IF NOT public.is_gestor_obra() THEN
    RAISE EXCEPTION 'Somente o Gestor da Obra pode decidir o Vale Desconto.';
  END IF;

  IF _decisao NOT IN ('ABONAR', 'NAO_ABONAR') THEN
    RAISE EXCEPTION 'Decisao invalida.';
  END IF;

  SELECT * INTO v_vale
  FROM public.vales_desconto
  WHERE id = _vale_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vale Desconto nao encontrado.';
  END IF;

  IF NOT public.tem_acesso_dashboard_obra(v_vale.obra_id) THEN
    RAISE EXCEPTION 'Gestor sem acesso a obra deste Vale Desconto.';
  END IF;

  IF v_vale.status <> 'AGUARDANDO_DECISAO' THEN
    RAISE EXCEPTION 'Este Vale ainda nao esta disponivel para decisao.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.vale_desconto_itens vi
    WHERE vi.vale_id = v_vale.id AND vi.valor_total IS NULL
  ) THEN
    RAISE EXCEPTION 'Aguarde o valor do SIGOB antes de decidir o Vale Desconto.';
  END IF;

  v_status := CASE WHEN _decisao = 'ABONAR' THEN 'ABONADO' ELSE 'NAO_ABONADO' END;

  UPDATE public.vales_desconto
  SET status = v_status,
      decisao = _decisao,
      decisao_observacao = NULLIF(btrim(COALESCE(_observacao, '')), ''),
      decisao_em = v_decisao_em,
      gestor_id = auth.uid(),
      atualizado_em = v_decisao_em
  WHERE id = v_vale.id;

  INSERT INTO public.vale_desconto_eventos (vale_id, tipo_evento, usuario_id, dados)
  VALUES (
    v_vale.id,
    CASE WHEN _decisao = 'ABONAR' THEN 'GESTOR_ABONOU' ELSE 'GESTOR_NAO_ABONOU' END,
    auth.uid(),
    jsonb_build_object(
      'decisao', _decisao,
      'observacao', NULLIF(btrim(COALESCE(_observacao, '')), ''),
      'fluxo_central', CASE WHEN _decisao = 'ABONAR' THEN 'ENCERRADO' ELSE 'ENCAMINHAR_ADMINISTRATIVO' END
    )
  );

  IF _decisao = 'NAO_ABONAR' THEN
    PERFORM mcm_private.preparar_encaminhamento_vale(v_vale.id);
  END IF;

  RETURN QUERY SELECT v_vale.id, v_status, v_decisao_em;
END;
$$;

REVOKE ALL ON FUNCTION public.decidir_vale_desconto(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decidir_vale_desconto(UUID, TEXT, TEXT) TO authenticated;
