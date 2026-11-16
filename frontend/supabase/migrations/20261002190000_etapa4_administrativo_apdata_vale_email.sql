-- Etapa 4 - Encaminhamento do Vale Desconto ao administrativo da obra.
-- O Apdata continua como fonte do contato administrativo. A Central guarda apenas
-- um espelho tecnico por obra para roteamento e um snapshot do destinatario no Vale.
-- Esta etapa prepara a fila auditavel de e-mail; o transporte real de e-mail e feito
-- por uma integracao de e-mail da aplicacao (Lovable Emails/servico transacional).

ALTER TABLE public.obras
  ADD COLUMN IF NOT EXISTS administrativo_nome_apdata TEXT,
  ADD COLUMN IF NOT EXISTS administrativo_email_apdata TEXT,
  ADD COLUMN IF NOT EXISTS administrativo_apdata_sync_em TIMESTAMPTZ;

COMMENT ON COLUMN public.obras.administrativo_nome_apdata IS
  'Nome do contato administrativo responsavel pela obra, espelhado do Apdata para roteamento de Vale Desconto.';
COMMENT ON COLUMN public.obras.administrativo_email_apdata IS
  'E-mail do contato administrativo responsavel pela obra, espelhado do Apdata. Nao e mantido manualmente pela operacao da Central.';
COMMENT ON COLUMN public.obras.administrativo_apdata_sync_em IS
  'Data/hora da ultima sincronizacao do contato administrativo desta obra recebida do Apdata.';

CREATE TABLE IF NOT EXISTS public.vale_desconto_encaminhamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vale_id UUID NOT NULL UNIQUE REFERENCES public.vales_desconto(id) ON DELETE CASCADE,
  obra_id UUID NOT NULL REFERENCES public.obras(id) ON DELETE RESTRICT,
  destinatario_nome TEXT,
  destinatario_email TEXT,
  origem_destinatario TEXT NOT NULL DEFAULT 'APDATA' CHECK (origem_destinatario IN ('APDATA')),
  status TEXT NOT NULL CHECK (status IN ('PENDENTE_ENVIO', 'ENVIADO', 'ERRO', 'SEM_DESTINATARIO')),
  assunto TEXT NOT NULL,
  conteudo_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  tentativas INTEGER NOT NULL DEFAULT 0 CHECK (tentativas >= 0),
  provider TEXT,
  provider_message_id TEXT,
  ultimo_erro TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  enviado_em TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_vale_desconto_encaminhamentos_status
  ON public.vale_desconto_encaminhamentos (status, criado_em);
CREATE INDEX IF NOT EXISTS idx_vale_desconto_encaminhamentos_obra
  ON public.vale_desconto_encaminhamentos (obra_id, criado_em DESC);

COMMENT ON TABLE public.vale_desconto_encaminhamentos IS
  'Fila e auditoria do encaminhamento administrativo de Vales nao abonados. O destinatario e congelado a partir do Apdata e o envio real e processado pelo backend de e-mail.';

ALTER TABLE public.vale_desconto_encaminhamentos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.vale_desconto_encaminhamentos FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.vale_desconto_encaminhamentos TO service_role;


-- Monta um snapshot suficiente para o e-mail/PDF sem depender de dados que possam
-- mudar posteriormente. Valores e decisao ja foram congelados no Vale.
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
  LEFT JOIN public.profiles pg ON pg.id = vd.gestor_id
  LEFT JOIN public.profiles pa ON pa.id = vd.almoxarife_id
  WHERE vd.id = _vale_id;
$$;

REVOKE ALL ON FUNCTION mcm_private.snapshot_encaminhamento_vale(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mcm_private.snapshot_encaminhamento_vale(UUID) TO service_role;


CREATE OR REPLACE FUNCTION mcm_private.preparar_encaminhamento_vale(_vale_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_vale public.vales_desconto%ROWTYPE;
  v_nome TEXT;
  v_email TEXT;
  v_status TEXT;
  v_assunto TEXT;
  v_id UUID;
  v_snapshot JSONB;
BEGIN
  SELECT * INTO v_vale
  FROM public.vales_desconto
  WHERE id = _vale_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vale Desconto nao encontrado.';
  END IF;

  IF v_vale.status <> 'NAO_ABONADO' OR v_vale.decisao <> 'NAO_ABONAR' THEN
    RETURN NULL;
  END IF;

  SELECT NULLIF(btrim(o.administrativo_nome_apdata), ''),
         NULLIF(lower(btrim(o.administrativo_email_apdata)), '')
    INTO v_nome, v_email
  FROM public.obras o
  WHERE o.id = v_vale.obra_id;

  v_status := CASE WHEN v_email IS NULL THEN 'SEM_DESTINATARIO' ELSE 'PENDENTE_ENVIO' END;
  v_assunto := format('Vale Desconto VD-%s - %s - %s', lpad(v_vale.numero::text, 6, '0'), v_vale.colaborador_nome, v_vale.obra_nome);
  v_snapshot := mcm_private.snapshot_encaminhamento_vale(v_vale.id);

  INSERT INTO public.vale_desconto_encaminhamentos (
    vale_id,
    obra_id,
    destinatario_nome,
    destinatario_email,
    origem_destinatario,
    status,
    assunto,
    conteudo_snapshot,
    atualizado_em
  )
  VALUES (
    v_vale.id,
    v_vale.obra_id,
    v_nome,
    v_email,
    'APDATA',
    v_status,
    v_assunto,
    COALESCE(v_snapshot, '{}'::jsonb),
    now()
  )
  ON CONFLICT (vale_id)
  DO UPDATE SET
    destinatario_nome = CASE
      WHEN public.vale_desconto_encaminhamentos.status = 'ENVIADO' THEN public.vale_desconto_encaminhamentos.destinatario_nome
      ELSE EXCLUDED.destinatario_nome
    END,
    destinatario_email = CASE
      WHEN public.vale_desconto_encaminhamentos.status = 'ENVIADO' THEN public.vale_desconto_encaminhamentos.destinatario_email
      ELSE EXCLUDED.destinatario_email
    END,
    status = CASE
      WHEN public.vale_desconto_encaminhamentos.status = 'ENVIADO' THEN 'ENVIADO'
      ELSE EXCLUDED.status
    END,
    assunto = CASE
      WHEN public.vale_desconto_encaminhamentos.status = 'ENVIADO' THEN public.vale_desconto_encaminhamentos.assunto
      ELSE EXCLUDED.assunto
    END,
    conteudo_snapshot = CASE
      WHEN public.vale_desconto_encaminhamentos.status = 'ENVIADO' THEN public.vale_desconto_encaminhamentos.conteudo_snapshot
      ELSE EXCLUDED.conteudo_snapshot
    END,
    atualizado_em = now()
  RETURNING id INTO v_id;

  INSERT INTO public.vale_desconto_eventos (vale_id, tipo_evento, usuario_id, dados)
  VALUES (
    v_vale.id,
    CASE WHEN v_email IS NULL THEN 'ENCAMINHAMENTO_SEM_DESTINATARIO' ELSE 'ENCAMINHAMENTO_PREPARADO' END,
    auth.uid(),
    jsonb_build_object(
      'origem_destinatario', 'APDATA',
      'destinatario_nome', v_nome,
      'destinatario_email', v_email,
      'status', v_status
    )
  );

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION mcm_private.preparar_encaminhamento_vale(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION mcm_private.preparar_encaminhamento_vale(UUID) TO service_role;


-- Simula o payload recebido da integracao Apdata para o contato administrativo
-- de uma Folha. Chamado exclusivamente por integracao/service_role.
CREATE OR REPLACE FUNCTION public.sincronizar_administrativo_apdata(
  _folha_apdata TEXT,
  _nome TEXT,
  _email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_obra_id UUID;
  v_email TEXT;
  v_atualizados INTEGER := 0;
  v_vale RECORD;
BEGIN
  IF NULLIF(btrim(COALESCE(_folha_apdata, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Folha Apdata obrigatoria.';
  END IF;

  v_email := NULLIF(lower(btrim(COALESCE(_email, ''))), '');
  IF v_email IS NULL OR v_email !~* '^[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}$' THEN
    RAISE EXCEPTION 'E-mail administrativo invalido.';
  END IF;

  SELECT o.id INTO v_obra_id
  FROM public.obras o
  WHERE o.ativo = true
    AND lower(btrim(COALESCE(o.folha_apdata, ''))) = lower(btrim(_folha_apdata))
  LIMIT 1;

  IF v_obra_id IS NULL THEN
    RAISE EXCEPTION 'Nenhuma obra ativa esta mapeada para a Folha Apdata informada.';
  END IF;

  UPDATE public.obras
  SET administrativo_nome_apdata = NULLIF(btrim(COALESCE(_nome, '')), ''),
      administrativo_email_apdata = v_email,
      administrativo_apdata_sync_em = now()
  WHERE id = v_obra_id;

  -- Se havia Vale nao abonado sem destinatario ou ainda pendente, atualiza a fila
  -- para o contato mais recente do Apdata. Encaminhamento ja ENVIADO permanece congelado.
  FOR v_vale IN
    SELECT vd.id
    FROM public.vales_desconto vd
    LEFT JOIN public.vale_desconto_encaminhamentos ve ON ve.vale_id = vd.id
    WHERE vd.obra_id = v_obra_id
      AND vd.status = 'NAO_ABONADO'
      AND (ve.id IS NULL OR ve.status IN ('SEM_DESTINATARIO', 'PENDENTE_ENVIO', 'ERRO'))
  LOOP
    PERFORM mcm_private.preparar_encaminhamento_vale(v_vale.id);
    v_atualizados := v_atualizados + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'obra_id', v_obra_id,
    'folha_apdata', btrim(_folha_apdata),
    'administrativo_nome', NULLIF(btrim(COALESCE(_nome, '')), ''),
    'administrativo_email', v_email,
    'encaminhamentos_atualizados', v_atualizados,
    'sincronizado_em', now()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.sincronizar_administrativo_apdata(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sincronizar_administrativo_apdata(TEXT, TEXT, TEXT) TO service_role;


-- Recria a decisao para preparar automaticamente o encaminhamento quando o
-- Gestor decidir NAO ABONAR. O desconto em folha continua fora da Central.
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
      'aviso', 'A Central registra a decisao, mas nao executa desconto em folha automaticamente.'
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


-- Dashboard passa a mostrar o roteamento administrativo sem liberar SELECT direto.
CREATE OR REPLACE FUNCTION public.listar_vales_desconto_dashboard(_obra_id UUID DEFAULT NULL)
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
    RAISE EXCEPTION 'Usuario sem permissao para consultar os Vales de Desconto desta obra.';
  END IF;

  WITH base AS (
    SELECT
      vd.*,
      r.data_retirada,
      pa.nome AS almoxarife_nome,
      pg.nome AS gestor_nome,
      ve.id AS encaminhamento_id,
      ve.destinatario_nome AS administrativo_nome,
      ve.destinatario_email AS administrativo_email,
      ve.status AS encaminhamento_status,
      ve.criado_em AS encaminhamento_criado_em,
      ve.enviado_em AS encaminhamento_enviado_em,
      ve.ultimo_erro AS encaminhamento_erro,
      COALESCE((SELECT SUM(vi.valor_total) FROM public.vale_desconto_itens vi WHERE vi.vale_id = vd.id), 0)::NUMERIC(14,2) AS valor_total,
      EXISTS (
        SELECT 1 FROM public.vale_desconto_itens vi
        WHERE vi.vale_id = vd.id AND vi.valor_total IS NULL
      ) AS possui_item_sem_valor
    FROM public.vales_desconto vd
    LEFT JOIN public.retiradas r ON r.id = vd.retirada_id
    LEFT JOIN public.profiles pa ON pa.id = vd.almoxarife_id
    LEFT JOIN public.profiles pg ON pg.id = vd.gestor_id
    LEFT JOIN public.vale_desconto_encaminhamentos ve ON ve.vale_id = vd.id
    WHERE vd.status <> 'CANCELADO'
      AND (_obra_id IS NULL OR vd.obra_id = _obra_id)
      AND (public.is_qsms_admin() OR public.tem_acesso_dashboard_obra(vd.obra_id))
  ), resumo AS (
    SELECT
      COUNT(*) FILTER (WHERE status = 'AGUARDANDO_DECISAO')::INTEGER AS aguardando_decisao,
      COUNT(*) FILTER (WHERE status = 'AGUARDANDO_VALOR')::INTEGER AS aguardando_valor,
      COUNT(*) FILTER (WHERE status IN ('AGUARDANDO_ENTREGA', 'AGUARDANDO_CIENCIA'))::INTEGER AS em_fluxo,
      COUNT(*) FILTER (WHERE status = 'ABONADO')::INTEGER AS abonados,
      COUNT(*) FILTER (WHERE status = 'NAO_ABONADO')::INTEGER AS nao_abonados,
      COUNT(*) FILTER (WHERE encaminhamento_status = 'PENDENTE_ENVIO')::INTEGER AS encaminhamentos_pendentes,
      COUNT(*) FILTER (WHERE encaminhamento_status = 'SEM_DESTINATARIO')::INTEGER AS encaminhamentos_sem_destinatario
    FROM base
  )
  SELECT jsonb_build_object(
    'resumo', jsonb_build_object(
      'aguardando_decisao', COALESCE(r.aguardando_decisao, 0),
      'aguardando_valor', COALESCE(r.aguardando_valor, 0),
      'em_fluxo', COALESCE(r.em_fluxo, 0),
      'abonados', COALESCE(r.abonados, 0),
      'nao_abonados', COALESCE(r.nao_abonados, 0),
      'encaminhamentos_pendentes', COALESCE(r.encaminhamentos_pendentes, 0),
      'encaminhamentos_sem_destinatario', COALESCE(r.encaminhamentos_sem_destinatario, 0)
    ),
    'vales', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', b.id,
          'numero', b.numero,
          'status', b.status,
          'solicitacao_id', b.solicitacao_id,
          'retirada_id', b.retirada_id,
          'obra_id', b.obra_id,
          'obra', b.obra_nome,
          'colaborador_id', b.colaborador_id,
          'colaborador', b.colaborador_nome,
          're', b.colaborador_re,
          'funcao', b.colaborador_funcao,
          'criado_em', b.criado_em,
          'data_retirada', b.data_retirada,
          'valor_total', b.valor_total,
          'possui_item_sem_valor', b.possui_item_sem_valor,
          'ciencia_colaborador_em', b.ciencia_colaborador_em,
          'ciencia_metodo', b.ciencia_metodo,
          'almoxarife', b.almoxarife_nome,
          'decisao', b.decisao,
          'decisao_observacao', b.decisao_observacao,
          'decisao_em', b.decisao_em,
          'gestor', b.gestor_nome,
          'encaminhamento', CASE WHEN b.encaminhamento_id IS NULL THEN NULL ELSE jsonb_build_object(
            'id', b.encaminhamento_id,
            'administrativo_nome', b.administrativo_nome,
            'administrativo_email', b.administrativo_email,
            'status', b.encaminhamento_status,
            'criado_em', b.encaminhamento_criado_em,
            'enviado_em', b.encaminhamento_enviado_em,
            'erro', b.encaminhamento_erro
          ) END,
          'itens', COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'id', vi.id,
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
            WHERE vi.vale_id = b.id
          ), '[]'::jsonb)
        ) ORDER BY
          CASE b.status
            WHEN 'AGUARDANDO_DECISAO' THEN 1
            WHEN 'AGUARDANDO_VALOR' THEN 2
            WHEN 'AGUARDANDO_CIENCIA' THEN 3
            WHEN 'AGUARDANDO_ENTREGA' THEN 4
            ELSE 5
          END,
          b.criado_em DESC
      ) FROM base b
    ), '[]'::jsonb)
  ) INTO v_resultado
  FROM resumo r;

  RETURN COALESCE(v_resultado, jsonb_build_object(
    'resumo', jsonb_build_object(
      'aguardando_decisao',0,'aguardando_valor',0,'em_fluxo',0,'abonados',0,'nao_abonados',0,
      'encaminhamentos_pendentes',0,'encaminhamentos_sem_destinatario',0
    ),
    'vales', '[]'::jsonb
  ));
END;
$$;

REVOKE ALL ON FUNCTION public.listar_vales_desconto_dashboard(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listar_vales_desconto_dashboard(UUID) TO authenticated;


-- O backend de e-mail chama estas funcoes depois da tentativa de envio.
CREATE OR REPLACE FUNCTION public.marcar_encaminhamento_vale_enviado(
  _encaminhamento_id UUID,
  _provider TEXT,
  _provider_message_id TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vale_id UUID;
BEGIN
  UPDATE public.vale_desconto_encaminhamentos
  SET status = 'ENVIADO',
      provider = NULLIF(btrim(COALESCE(_provider, '')), ''),
      provider_message_id = NULLIF(btrim(COALESCE(_provider_message_id, '')), ''),
      tentativas = tentativas + 1,
      ultimo_erro = NULL,
      enviado_em = now(),
      atualizado_em = now()
  WHERE id = _encaminhamento_id
    AND status <> 'ENVIADO'
  RETURNING vale_id INTO v_vale_id;

  IF v_vale_id IS NOT NULL THEN
    INSERT INTO public.vale_desconto_eventos (vale_id, tipo_evento, dados)
    VALUES (v_vale_id, 'ENCAMINHAMENTO_EMAIL_ENVIADO', jsonb_build_object('provider', _provider, 'provider_message_id', _provider_message_id));
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.marcar_encaminhamento_vale_erro(
  _encaminhamento_id UUID,
  _erro TEXT,
  _provider TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_vale_id UUID;
BEGIN
  UPDATE public.vale_desconto_encaminhamentos
  SET status = 'ERRO',
      provider = NULLIF(btrim(COALESCE(_provider, '')), ''),
      tentativas = tentativas + 1,
      ultimo_erro = LEFT(COALESCE(_erro, 'Falha nao informada.'), 2000),
      atualizado_em = now()
  WHERE id = _encaminhamento_id
  RETURNING vale_id INTO v_vale_id;

  IF v_vale_id IS NOT NULL THEN
    INSERT INTO public.vale_desconto_eventos (vale_id, tipo_evento, dados)
    VALUES (v_vale_id, 'ENCAMINHAMENTO_EMAIL_ERRO', jsonb_build_object('provider', _provider, 'erro', LEFT(COALESCE(_erro, ''), 1000)));
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.marcar_encaminhamento_vale_enviado(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marcar_encaminhamento_vale_erro(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.marcar_encaminhamento_vale_enviado(UUID, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.marcar_encaminhamento_vale_erro(UUID, TEXT, TEXT) TO service_role;


-- Backfill dos Vales ja NAO ABONADOS: cria a fila usando o contato Apdata atual,
-- quando disponivel; senao deixa explicitamente SEM_DESTINATARIO.
DO $$
DECLARE
  v_vale RECORD;
BEGIN
  FOR v_vale IN
    SELECT vd.id
    FROM public.vales_desconto vd
    WHERE vd.status = 'NAO_ABONADO'
  LOOP
    PERFORM mcm_private.preparar_encaminhamento_vale(v_vale.id);
  END LOOP;
END;
$$;
