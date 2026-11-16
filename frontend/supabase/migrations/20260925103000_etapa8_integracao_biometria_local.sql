-- Etapa 8 - integracao controlada com o motor biometrico local MCM.
-- O piloto local continua NAO obrigatorio para concluir o aceite.
-- A verificacao real e registrada somente pelo backend seguro (Edge Function),
-- nunca diretamente pelo navegador.

CREATE UNIQUE INDEX IF NOT EXISTS ux_biometria_provider_transaction
  ON public.biometria_verificacoes(provedor, provider_transaction_id)
  WHERE provider_transaction_id IS NOT NULL;

CREATE OR REPLACE FUNCTION mcm_private.validar_config_biometria_local()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.provedor = 'MCM_LOCAL_PILOTO' THEN
    IF NEW.exigir_para_aceite THEN
      RAISE EXCEPTION 'O motor biometrico local piloto nao pode ser obrigatorio para concluir o aceite.';
    END IF;
    IF NEW.exigir_prova_vida THEN
      RAISE EXCEPTION 'O antifraude local piloto nao deve ser marcado como prova de vida certificada.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS biometria_config_validar_piloto_local ON public.biometria_config;
CREATE TRIGGER biometria_config_validar_piloto_local
BEFORE INSERT OR UPDATE ON public.biometria_config
FOR EACH ROW EXECUTE FUNCTION mcm_private.validar_config_biometria_local();

CREATE OR REPLACE FUNCTION public.configurar_biometria_local_piloto(
  _validade_verificacao_segundos INTEGER DEFAULT 600
)
RETURNS public.biometria_config
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result public.biometria_config%ROWTYPE;
BEGIN
  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas QSMS/Admin pode configurar a biometria.';
  END IF;

  IF _validade_verificacao_segundos < 60 OR _validade_verificacao_segundos > 3600 THEN
    RAISE EXCEPTION 'Validade deve estar entre 60 e 3600 segundos.';
  END IF;

  UPDATE public.biometria_config
  SET modo = 'PROVEDOR_REAL',
      provedor = 'MCM_LOCAL_PILOTO',
      exigir_para_aceite = false,
      exigir_prova_vida = false,
      validade_verificacao_segundos = _validade_verificacao_segundos,
      updated_at = now(),
      updated_by = auth.uid()
  WHERE id = 1
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.configurar_biometria_local_piloto(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.configurar_biometria_local_piloto(INTEGER) TO authenticated;

-- Corrige a selecao da verificacao para nunca reutilizar uma aprovacao antiga
-- se houver uma tentativa biometrica posterior reprovada/inconclusiva.
CREATE OR REPLACE FUNCTION mcm_private.vincular_biometria_ao_aceite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_cfg public.biometria_config%ROWTYPE;
  v_colaborador_id UUID;
  v_verificacao public.biometria_verificacoes%ROWTYPE;
  v_referencia TIMESTAMPTZ;
  v_aprovada BOOLEAN := false;
BEGIN
  SELECT * INTO v_cfg FROM public.biometria_config WHERE id = 1;
  IF NOT FOUND OR v_cfg.modo = 'DESATIVADA' THEN
    RETURN NEW;
  END IF;

  SELECT colaborador_id INTO v_colaborador_id
  FROM public.retiradas
  WHERE id = NEW.retirada_id;

  v_referencia := COALESCE(NEW.assinado_em_dispositivo, NEW.registrado_em_servidor, now());

  IF v_cfg.modo = 'PILOTO_DEMO' THEN
    SELECT * INTO v_verificacao
    FROM public.biometria_verificacoes v
    WHERE v.retirada_id = NEW.retirada_id
      AND v.colaborador_id = v_colaborador_id
      AND v.usuario_id = NEW.confirmado_por
      AND v.resultado = 'DEMONSTRACAO'
      AND v.capturado_em <= v_referencia + interval '2 minutes'
      AND v.valido_ate >= v_referencia
    ORDER BY v.capturado_em DESC
    LIMIT 1;
    v_aprovada := FOUND;
  ELSE
    SELECT * INTO v_verificacao
    FROM public.biometria_verificacoes v
    WHERE v.retirada_id = NEW.retirada_id
      AND v.colaborador_id = v_colaborador_id
      AND v.usuario_id = NEW.confirmado_por
      AND v.modo = 'REAL'
      AND v.capturado_em <= v_referencia + interval '2 minutes'
      AND v.valido_ate >= v_referencia
    ORDER BY v.capturado_em DESC
    LIMIT 1;

    IF FOUND THEN
      v_aprovada := v_verificacao.resultado = 'APROVADA'
        AND v_verificacao.match_resultado = 'APROVADO'
        AND (NOT v_cfg.exigir_prova_vida OR v_verificacao.prova_vida_resultado = 'APROVADA');
    END IF;
  END IF;

  IF NOT v_aprovada THEN
    IF v_cfg.modo = 'PROVEDOR_REAL' AND v_cfg.exigir_para_aceite THEN
      RAISE EXCEPTION 'E necessaria uma verificacao biometrica real aprovada e atual antes do aceite.';
    END IF;
    RETURN NEW;
  END IF;

  INSERT INTO public.biometria_vinculos_aceite (
    aceite_id, verificacao_id, vinculado_em
  ) VALUES (
    NEW.id, v_verificacao.id, clock_timestamp()
  );

  INSERT INTO public.eventos_aceite (
    retirada_id, aceite_id, tipo_evento, usuario_id, data_hora, dados_adicionais
  ) VALUES (
    NEW.retirada_id,
    NEW.id,
    CASE WHEN v_verificacao.modo = 'REAL' THEN 'BIOMETRIA_VINCULADA_AO_ACEITE' ELSE 'BIOMETRIA_DEMO_VINCULADA_AO_ACEITE' END,
    NEW.confirmado_por,
    clock_timestamp(),
    jsonb_build_object(
      'verificacao_id', v_verificacao.id,
      'modo', v_verificacao.modo,
      'resultado', v_verificacao.resultado,
      'prova_vida', v_verificacao.prova_vida_resultado,
      'match', v_verificacao.match_resultado,
      'provedor', v_verificacao.provedor
    )
  );

  RETURN NEW;
END;
$$;
