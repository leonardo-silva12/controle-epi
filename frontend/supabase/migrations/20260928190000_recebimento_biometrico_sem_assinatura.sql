-- Fluxo final do piloto: biometria facial + confirmacao eletrônica do recebimento.
-- A assinatura desenhada deixa de ser obrigatoria para novos aceites digitais.
-- Registros antigos continuam preservados com seus arquivos de assinatura.

ALTER TABLE public.aceites_epi
  ALTER COLUMN assinatura_arquivo DROP NOT NULL,
  ALTER COLUMN assinatura_hash DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.registrar_recebimento_epi_biometrico(
  _retirada_id UUID,
  _confirmado_em_dispositivo TIMESTAMPTZ DEFAULT NULL,
  _user_agent TEXT DEFAULT NULL,
  _metadados JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (aceite_id UUID, protocolo TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_retirada public.retiradas%ROWTYPE;
  v_aceite_id UUID := gen_random_uuid();
  v_protocolo TEXT;
  v_termo_versao CONSTANT TEXT := 'EPI_RECEBIMENTO_BIOMETRIA_V1';
  v_termo_texto CONSTANT TEXT := 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.';
  v_snapshot JSONB;
  v_snapshot_hash TEXT;
  v_headers JSONB := '{}'::jsonb;
  v_ip TEXT;
  v_metadados JSONB := COALESCE(_metadados, '{}'::jsonb);
  v_registrado_em TIMESTAMPTZ := clock_timestamp();
  v_confirmado_em TIMESTAMPTZ := COALESCE(_confirmado_em_dispositivo, clock_timestamp());
  v_key_version INTEGER;
  v_integrity_hmac TEXT;
  v_cfg public.biometria_config%ROWTYPE;
  v_verificacao public.biometria_verificacoes%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF v_confirmado_em > clock_timestamp() + interval '5 minutes' THEN
    RAISE EXCEPTION 'Data de confirmacao invalida.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil::text = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem confirmar o recebimento.';
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas r
  WHERE r.id = _retirada_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Retirada nao encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_retirada.obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a obra desta retirada.';
  END IF;

  IF v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    RAISE EXCEPTION 'Esta retirada nao esta disponivel para confirmacao.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.aceites_epi a WHERE a.retirada_id = _retirada_id) THEN
    RAISE EXCEPTION 'Esta retirada ja possui recebimento registrado.';
  END IF;

  SELECT * INTO v_cfg FROM public.biometria_config WHERE id = 1;
  IF NOT FOUND OR v_cfg.modo <> 'PROVEDOR_REAL' THEN
    RAISE EXCEPTION 'A confirmacao digital sem assinatura exige biometria real ativa.';
  END IF;

  -- Usa sempre a tentativa biometrica mais recente. Uma tentativa posterior
  -- reprovada/inconclusiva impede o reaproveitamento de uma aprovacao antiga.
  SELECT * INTO v_verificacao
  FROM public.biometria_verificacoes v
  WHERE v.retirada_id = v_retirada.id
    AND v.colaborador_id = v_retirada.colaborador_id
    AND v.usuario_id = auth.uid()
    AND v.modo = 'REAL'
    AND v.provedor = v_cfg.provedor
    AND v.capturado_em <= v_confirmado_em + interval '2 minutes'
  ORDER BY v.capturado_em DESC
  LIMIT 1;

  IF NOT FOUND
     OR v_verificacao.resultado <> 'APROVADA'
     OR v_verificacao.match_resultado <> 'APROVADO'
     OR v_verificacao.valido_ate IS NULL
     OR v_verificacao.valido_ate < v_confirmado_em
     OR (v_cfg.exigir_prova_vida AND v_verificacao.prova_vida_resultado <> 'APROVADA') THEN
    RAISE EXCEPTION 'Valide a identidade do colaborador por biometria antes de confirmar o recebimento.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_key_version IS NULL THEN
    RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.';
  END IF;

  SELECT jsonb_build_object(
    'retirada_id', r.id,
    'sigob_id', r.sigob_id,
    'origem', r.origem,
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
          'unidade', ri.unidade
        ) ORDER BY ri.created_at, ri.id
      )
      FROM public.retirada_itens ri
      WHERE ri.retirada_id = r.id
    ), '[]'::jsonb),
    'termo_versao', v_termo_versao,
    'termo_texto', v_termo_texto,
    'metodo_confirmacao', 'BIOMETRIA_FACIAL',
    'verificacao_biometrica_id', v_verificacao.id
  ) INTO v_snapshot
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  WHERE r.id = _retirada_id;

  v_snapshot_hash := encode(extensions.digest(convert_to(v_snapshot::text, 'UTF8'), 'sha256'), 'hex');
  v_protocolo := 'ACE-' || to_char(v_registrado_em, 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  BEGIN
    v_headers := COALESCE(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
  EXCEPTION WHEN OTHERS THEN
    v_headers := '{}'::jsonb;
  END;

  v_ip := NULLIF(
    trim(split_part(COALESCE(v_headers->>'x-forwarded-for', v_headers->>'cf-connecting-ip', ''), ',', 1)),
    ''
  );

  v_metadados := v_metadados || jsonb_build_object(
    'metodo_confirmacao', 'BIOMETRIA_FACIAL',
    'assinatura_desenhada', false,
    'verificacao_biometrica_id', v_verificacao.id
  );

  v_integrity_hmac := mcm_private.calcular_selo_aceite(
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    NULL,
    NULL,
    auth.uid(),
    v_confirmado_em,
    v_registrado_em,
    v_ip,
    _user_agent,
    v_metadados,
    v_key_version
  );

  INSERT INTO public.aceites_epi (
    id,
    retirada_id,
    protocolo,
    termo_versao,
    termo_texto,
    snapshot,
    snapshot_hash,
    assinatura_arquivo,
    assinatura_hash,
    confirmado_por,
    assinado_em_dispositivo,
    registrado_em_servidor,
    ip,
    user_agent,
    metadados,
    integrity_hmac,
    integrity_key_version,
    integrity_payload_version,
    selado_em,
    selado_origem
  ) VALUES (
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    NULL,
    NULL,
    auth.uid(),
    v_confirmado_em,
    v_registrado_em,
    v_ip,
    _user_agent,
    v_metadados,
    v_integrity_hmac,
    v_key_version,
    'ACEITE_HMAC_V1',
    v_registrado_em,
    'REGISTRO'
  );

  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = _retirada_id;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    aceite_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  ) VALUES (
    _retirada_id,
    v_aceite_id,
    'ACEITE_REGISTRADO',
    auth.uid(),
    v_registrado_em,
    jsonb_build_object(
      'protocolo', v_protocolo,
      'metodo_confirmacao', 'BIOMETRIA_FACIAL',
      'verificacao_biometrica_id', v_verificacao.id,
      'snapshot_hash', v_snapshot_hash,
      'integrity_payload_version', 'ACEITE_HMAC_V1',
      'integrity_key_version', v_key_version,
      'selado_origem', 'REGISTRO',
      'confirmado_em_dispositivo', v_confirmado_em
    )
  );

  RETURN QUERY SELECT v_aceite_id, v_protocolo;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_recebimento_epi_biometrico(UUID, TIMESTAMPTZ, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_recebimento_epi_biometrico(UUID, TIMESTAMPTZ, TEXT, JSONB) TO authenticated;
