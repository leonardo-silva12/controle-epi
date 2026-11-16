-- Etapa 7A - infraestrutura de biometria facial piloto.
-- Esta migracao NAO implementa reconhecimento facial nem prova de vida por conta propria.
-- Ela cria a arquitetura, auditoria e o modo de demonstracao para testar camera/fluxo
-- sem registrar uma demonstracao como se fosse uma biometria real.

CREATE SCHEMA IF NOT EXISTS mcm_private;
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.biometria_config (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  modo TEXT NOT NULL DEFAULT 'PILOTO_DEMO'
    CHECK (modo IN ('DESATIVADA', 'PILOTO_DEMO', 'PROVEDOR_REAL')),
  provedor TEXT NOT NULL DEFAULT 'DEMO_LOCAL',
  exigir_para_aceite BOOLEAN NOT NULL DEFAULT false,
  exigir_prova_vida BOOLEAN NOT NULL DEFAULT true,
  validade_verificacao_segundos INTEGER NOT NULL DEFAULT 600
    CHECK (validade_verificacao_segundos BETWEEN 60 AND 3600),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  CHECK (NOT (modo = 'PILOTO_DEMO' AND exigir_para_aceite = true))
);

INSERT INTO public.biometria_config (id, modo, provedor, exigir_para_aceite, exigir_prova_vida)
VALUES (1, 'PILOTO_DEMO', 'DEMO_LOCAL', false, true)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.biometria_cadastros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_id UUID NOT NULL UNIQUE REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  provedor TEXT NOT NULL DEFAULT 'DEMO_LOCAL',
  provider_subject_id TEXT,
  status TEXT NOT NULL DEFAULT 'PARTICIPANTE_PILOTO'
    CHECK (status IN ('PARTICIPANTE_PILOTO', 'CADASTRO_PENDENTE', 'ATIVO', 'REVOGADO')),
  habilitado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  habilitado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  revogado_em TIMESTAMPTZ,
  revogado_por UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  metadados JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.biometria_verificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  retirada_id UUID NOT NULL REFERENCES public.retiradas(id) ON DELETE RESTRICT,
  colaborador_id UUID NOT NULL REFERENCES public.colaboradores(id) ON DELETE RESTRICT,
  cadastro_id UUID REFERENCES public.biometria_cadastros(id) ON DELETE RESTRICT,
  usuario_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  provedor TEXT NOT NULL,
  modo TEXT NOT NULL CHECK (modo IN ('DEMONSTRACAO', 'REAL')),
  provider_transaction_id TEXT,
  resultado TEXT NOT NULL
    CHECK (resultado IN ('DEMONSTRACAO', 'APROVADA', 'REPROVADA', 'ERRO', 'EXCECAO')),
  prova_vida_resultado TEXT NOT NULL DEFAULT 'NAO_EXECUTADA'
    CHECK (prova_vida_resultado IN ('NAO_EXECUTADA', 'APROVADA', 'REPROVADA', 'INDETERMINADA')),
  match_resultado TEXT NOT NULL DEFAULT 'NAO_EXECUTADO'
    CHECK (match_resultado IN ('NAO_EXECUTADO', 'APROVADO', 'REPROVADO', 'INDETERMINADO')),
  score NUMERIC(8,5),
  threshold NUMERIC(8,5),
  capturado_em TIMESTAMPTZ NOT NULL,
  registrado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  valido_ate TIMESTAMPTZ NOT NULL,
  metadados JSONB NOT NULL DEFAULT '{}'::jsonb,
  integrity_hmac TEXT NOT NULL DEFAULT '',
  integrity_key_version INTEGER NOT NULL DEFAULT 1,
  integrity_payload_version TEXT NOT NULL DEFAULT 'BIOMETRIA_HMAC_V1'
);

CREATE INDEX IF NOT EXISTS idx_biometria_verificacoes_retirada
  ON public.biometria_verificacoes(retirada_id, capturado_em DESC);
CREATE INDEX IF NOT EXISTS idx_biometria_verificacoes_colaborador
  ON public.biometria_verificacoes(colaborador_id, capturado_em DESC);

CREATE TABLE IF NOT EXISTS public.biometria_vinculos_aceite (
  aceite_id UUID PRIMARY KEY REFERENCES public.aceites_epi(id) ON DELETE RESTRICT,
  verificacao_id UUID NOT NULL UNIQUE REFERENCES public.biometria_verificacoes(id) ON DELETE RESTRICT,
  vinculado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  integrity_hmac TEXT NOT NULL DEFAULT '',
  integrity_key_version INTEGER NOT NULL DEFAULT 1,
  integrity_payload_version TEXT NOT NULL DEFAULT 'BIOMETRIA_VINCULO_HMAC_V1'
);

ALTER TABLE public.biometria_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometria_cadastros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometria_verificacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometria_vinculos_aceite ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS biometria_config_select ON public.biometria_config;
CREATE POLICY biometria_config_select ON public.biometria_config
FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS biometria_cadastros_admin_select ON public.biometria_cadastros;
CREATE POLICY biometria_cadastros_admin_select ON public.biometria_cadastros
FOR SELECT TO authenticated USING (public.is_qsms_admin());

DROP POLICY IF EXISTS biometria_verificacoes_select ON public.biometria_verificacoes;
CREATE POLICY biometria_verificacoes_select ON public.biometria_verificacoes
FOR SELECT TO authenticated USING (
  public.is_qsms_admin()
  OR EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND public.tem_acesso_obra(r.obra_id)
  )
);

DROP POLICY IF EXISTS biometria_vinculos_select ON public.biometria_vinculos_aceite;
CREATE POLICY biometria_vinculos_select ON public.biometria_vinculos_aceite
FOR SELECT TO authenticated USING (
  public.is_qsms_admin()
  OR EXISTS (
    SELECT 1
    FROM public.aceites_epi a
    JOIN public.retiradas r ON r.id = a.retirada_id
    WHERE a.id = aceite_id AND public.tem_acesso_obra(r.obra_id)
  )
);

REVOKE INSERT, UPDATE, DELETE ON public.biometria_config FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.biometria_cadastros FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.biometria_verificacoes FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.biometria_vinculos_aceite FROM authenticated;
GRANT SELECT ON public.biometria_config TO authenticated;
GRANT SELECT ON public.biometria_cadastros TO authenticated;
GRANT SELECT ON public.biometria_verificacoes TO authenticated;
GRANT SELECT ON public.biometria_vinculos_aceite TO authenticated;
GRANT ALL ON public.biometria_config, public.biometria_cadastros, public.biometria_verificacoes, public.biometria_vinculos_aceite TO service_role;

CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_biometria()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Registros de verificacao/vinculo biometrico sao imutaveis.';
END;
$$;

DROP TRIGGER IF EXISTS biometria_verificacoes_imutaveis ON public.biometria_verificacoes;
CREATE TRIGGER biometria_verificacoes_imutaveis
BEFORE UPDATE OR DELETE ON public.biometria_verificacoes
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_biometria();

DROP TRIGGER IF EXISTS biometria_vinculos_imutaveis ON public.biometria_vinculos_aceite;
CREATE TRIGGER biometria_vinculos_imutaveis
BEFORE UPDATE OR DELETE ON public.biometria_vinculos_aceite
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_biometria();

CREATE OR REPLACE FUNCTION mcm_private.selar_verificacao_biometrica()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private, extensions
AS $$
DECLARE
  v_key_version INTEGER;
  v_secret BYTEA;
  v_payload JSONB;
BEGIN
  SELECT version, segredo INTO v_key_version, v_secret
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Chave de integridade indisponivel.';
  END IF;

  NEW.integrity_key_version := v_key_version;
  NEW.integrity_payload_version := 'BIOMETRIA_HMAC_V1';

  v_payload := jsonb_build_object(
    'payload_version', NEW.integrity_payload_version,
    'key_version', NEW.integrity_key_version,
    'id', NEW.id,
    'retirada_id', NEW.retirada_id,
    'colaborador_id', NEW.colaborador_id,
    'cadastro_id', NEW.cadastro_id,
    'usuario_id', NEW.usuario_id,
    'provedor', NEW.provedor,
    'modo', NEW.modo,
    'provider_transaction_id', NEW.provider_transaction_id,
    'resultado', NEW.resultado,
    'prova_vida_resultado', NEW.prova_vida_resultado,
    'match_resultado', NEW.match_resultado,
    'score', NEW.score,
    'threshold', NEW.threshold,
    'capturado_em', to_char(NEW.capturado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'registrado_em', to_char(NEW.registrado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'valido_ate', to_char(NEW.valido_ate AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'metadados', NEW.metadados
  );

  NEW.integrity_hmac := encode(
    extensions.hmac(convert_to(v_payload::text, 'UTF8'), v_secret, 'sha256'),
    'hex'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS biometria_verificacoes_selar ON public.biometria_verificacoes;
CREATE TRIGGER biometria_verificacoes_selar
BEFORE INSERT ON public.biometria_verificacoes
FOR EACH ROW EXECUTE FUNCTION mcm_private.selar_verificacao_biometrica();

CREATE OR REPLACE FUNCTION mcm_private.selar_vinculo_biometrico()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private, extensions
AS $$
DECLARE
  v_key_version INTEGER;
  v_secret BYTEA;
  v_payload JSONB;
BEGIN
  SELECT version, segredo INTO v_key_version, v_secret
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Chave de integridade indisponivel.';
  END IF;

  NEW.integrity_key_version := v_key_version;
  NEW.integrity_payload_version := 'BIOMETRIA_VINCULO_HMAC_V1';

  v_payload := jsonb_build_object(
    'payload_version', NEW.integrity_payload_version,
    'key_version', NEW.integrity_key_version,
    'aceite_id', NEW.aceite_id,
    'verificacao_id', NEW.verificacao_id,
    'vinculado_em', to_char(NEW.vinculado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
  );

  NEW.integrity_hmac := encode(
    extensions.hmac(convert_to(v_payload::text, 'UTF8'), v_secret, 'sha256'),
    'hex'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS biometria_vinculos_selar ON public.biometria_vinculos_aceite;
CREATE TRIGGER biometria_vinculos_selar
BEFORE INSERT ON public.biometria_vinculos_aceite
FOR EACH ROW EXECUTE FUNCTION mcm_private.selar_vinculo_biometrico();

CREATE OR REPLACE FUNCTION public.configurar_biometria_piloto(
  _modo TEXT,
  _provedor TEXT DEFAULT 'DEMO_LOCAL',
  _exigir_para_aceite BOOLEAN DEFAULT false,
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

  IF _modo NOT IN ('DESATIVADA', 'PILOTO_DEMO', 'PROVEDOR_REAL') THEN
    RAISE EXCEPTION 'Modo de biometria invalido.';
  END IF;

  IF _modo = 'PILOTO_DEMO' AND _exigir_para_aceite THEN
    RAISE EXCEPTION 'O modo demonstracao nao pode ser exigido como biometria real.';
  END IF;

  IF _validade_verificacao_segundos < 60 OR _validade_verificacao_segundos > 3600 THEN
    RAISE EXCEPTION 'Validade deve estar entre 60 e 3600 segundos.';
  END IF;

  UPDATE public.biometria_config
  SET modo = _modo,
      provedor = COALESCE(NULLIF(trim(_provedor), ''), 'DEMO_LOCAL'),
      exigir_para_aceite = _exigir_para_aceite,
      validade_verificacao_segundos = _validade_verificacao_segundos,
      updated_at = now(),
      updated_by = auth.uid()
  WHERE id = 1
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.configurar_biometria_piloto(TEXT, TEXT, BOOLEAN, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.configurar_biometria_piloto(TEXT, TEXT, BOOLEAN, INTEGER) TO authenticated;

CREATE OR REPLACE FUNCTION public.definir_participacao_biometria(
  _colaborador_id UUID,
  _ativo BOOLEAN
)
RETURNS TABLE (cadastro_id UUID, status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cadastro public.biometria_cadastros%ROWTYPE;
  v_provedor TEXT;
BEGIN
  IF NOT public.is_qsms_admin() THEN
    RAISE EXCEPTION 'Apenas QSMS/Admin pode alterar a participacao no piloto.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.colaboradores c WHERE c.id = _colaborador_id) THEN
    RAISE EXCEPTION 'Colaborador nao encontrado.';
  END IF;

  SELECT provedor INTO v_provedor FROM public.biometria_config WHERE id = 1;

  SELECT * INTO v_cadastro
  FROM public.biometria_cadastros
  WHERE colaborador_id = _colaborador_id;

  IF _ativo THEN
    IF FOUND THEN
      UPDATE public.biometria_cadastros
      SET status = 'PARTICIPANTE_PILOTO',
          provedor = COALESCE(v_provedor, 'DEMO_LOCAL'),
          habilitado_em = now(),
          habilitado_por = auth.uid(),
          revogado_em = NULL,
          revogado_por = NULL
      WHERE id = v_cadastro.id
      RETURNING * INTO v_cadastro;
    ELSE
      INSERT INTO public.biometria_cadastros (
        colaborador_id, provedor, status, habilitado_por
      ) VALUES (
        _colaborador_id, COALESCE(v_provedor, 'DEMO_LOCAL'), 'PARTICIPANTE_PILOTO', auth.uid()
      ) RETURNING * INTO v_cadastro;
    END IF;
  ELSE
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Colaborador nao participa do piloto.';
    END IF;
    UPDATE public.biometria_cadastros
    SET status = 'REVOGADO',
        revogado_em = now(),
        revogado_por = auth.uid()
    WHERE id = v_cadastro.id
    RETURNING * INTO v_cadastro;
  END IF;

  RETURN QUERY SELECT v_cadastro.id, v_cadastro.status;
END;
$$;

REVOKE ALL ON FUNCTION public.definir_participacao_biometria(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.definir_participacao_biometria(UUID, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.obter_estado_biometria_retirada(_retirada_id UUID)
RETURNS TABLE (
  modo TEXT,
  provedor TEXT,
  exigir_para_aceite BOOLEAN,
  participante_piloto BOOLEAN,
  cadastro_id UUID,
  cadastro_status TEXT,
  ultima_verificacao_id UUID,
  ultima_resultado TEXT,
  ultima_prova_vida TEXT,
  ultima_match TEXT,
  ultima_capturado_em TIMESTAMPTZ,
  ultima_valido_ate TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_obra_id UUID;
  v_colaborador_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  SELECT obra_id, colaborador_id INTO v_obra_id, v_colaborador_id
  FROM public.retiradas
  WHERE id = _retirada_id;

  IF v_obra_id IS NULL THEN
    RAISE EXCEPTION 'Retirada nao encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a esta retirada.';
  END IF;

  RETURN QUERY
  SELECT
    cfg.modo,
    cfg.provedor,
    cfg.exigir_para_aceite,
    (bc.id IS NOT NULL AND bc.status IN ('PARTICIPANTE_PILOTO', 'ATIVO')),
    bc.id,
    bc.status,
    bv.id,
    bv.resultado,
    bv.prova_vida_resultado,
    bv.match_resultado,
    bv.capturado_em,
    bv.valido_ate
  FROM public.biometria_config cfg
  LEFT JOIN public.biometria_cadastros bc
    ON bc.colaborador_id = v_colaborador_id
  LEFT JOIN LATERAL (
    SELECT v.*
    FROM public.biometria_verificacoes v
    WHERE v.retirada_id = _retirada_id
      AND v.colaborador_id = v_colaborador_id
      AND v.usuario_id = auth.uid()
    ORDER BY v.capturado_em DESC
    LIMIT 1
  ) bv ON true
  WHERE cfg.id = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.obter_estado_biometria_retirada(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obter_estado_biometria_retirada(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.registrar_verificacao_biometrica_demo(
  _retirada_id UUID,
  _capturado_em TIMESTAMPTZ,
  _metadados JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  verificacao_id UUID,
  resultado TEXT,
  valido_ate TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cfg public.biometria_config%ROWTYPE;
  v_retirada public.retiradas%ROWTYPE;
  v_cadastro public.biometria_cadastros%ROWTYPE;
  v_id UUID := gen_random_uuid();
  v_valido_ate TIMESTAMPTZ;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem executar o piloto biometrico na retirada.';
  END IF;

  SELECT * INTO v_cfg FROM public.biometria_config WHERE id = 1;
  IF v_cfg.modo <> 'PILOTO_DEMO' THEN
    RAISE EXCEPTION 'O modo demonstracao da biometria nao esta ativo.';
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas
  WHERE id = _retirada_id;

  IF NOT FOUND OR v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    RAISE EXCEPTION 'Retirada indisponivel para verificacao.';
  END IF;

  IF NOT public.tem_acesso_obra(v_retirada.obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a obra desta retirada.';
  END IF;

  SELECT * INTO v_cadastro
  FROM public.biometria_cadastros
  WHERE colaborador_id = v_retirada.colaborador_id
    AND status IN ('PARTICIPANTE_PILOTO', 'ATIVO');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Este colaborador nao esta habilitado no piloto de biometria.';
  END IF;

  v_valido_ate := _capturado_em + make_interval(secs => v_cfg.validade_verificacao_segundos);

  INSERT INTO public.biometria_verificacoes (
    id,
    retirada_id,
    colaborador_id,
    cadastro_id,
    usuario_id,
    provedor,
    modo,
    provider_transaction_id,
    resultado,
    prova_vida_resultado,
    match_resultado,
    capturado_em,
    registrado_em,
    valido_ate,
    metadados
  ) VALUES (
    v_id,
    v_retirada.id,
    v_retirada.colaborador_id,
    v_cadastro.id,
    auth.uid(),
    'DEMO_LOCAL',
    'DEMONSTRACAO',
    'DEMO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
    'DEMONSTRACAO',
    'NAO_EXECUTADA',
    'NAO_EXECUTADO',
    _capturado_em,
    clock_timestamp(),
    v_valido_ate,
    COALESCE(_metadados, '{}'::jsonb) || jsonb_build_object(
      'aviso', 'DEMONSTRACAO_NAO_E_BIOMETRIA_REAL',
      'imagem_armazenada', false
    )
  );

  INSERT INTO public.eventos_aceite (
    retirada_id, tipo_evento, usuario_id, data_hora, dados_adicionais
  ) VALUES (
    v_retirada.id,
    'BIOMETRIA_DEMO_REGISTRADA',
    auth.uid(),
    clock_timestamp(),
    jsonb_build_object(
      'verificacao_id', v_id,
      'resultado', 'DEMONSTRACAO',
      'prova_vida', 'NAO_EXECUTADA',
      'match', 'NAO_EXECUTADO',
      'imagem_armazenada', false
    )
  );

  RETURN QUERY SELECT v_id, 'DEMONSTRACAO'::TEXT, v_valido_ate;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_verificacao_biometrica_demo(UUID, TIMESTAMPTZ, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_verificacao_biometrica_demo(UUID, TIMESTAMPTZ, JSONB) TO authenticated;

-- Vincula automaticamente ao aceite a verificacao biometrica mais recente aplicavel.
-- No PILOTO_DEMO o vinculo e apenas demonstrativo e nunca e exigido para concluir o aceite.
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
  ELSE
    SELECT * INTO v_verificacao
    FROM public.biometria_verificacoes v
    WHERE v.retirada_id = NEW.retirada_id
      AND v.colaborador_id = v_colaborador_id
      AND v.usuario_id = NEW.confirmado_por
      AND v.modo = 'REAL'
      AND v.resultado = 'APROVADA'
      AND v.match_resultado = 'APROVADO'
      AND (NOT v_cfg.exigir_prova_vida OR v.prova_vida_resultado = 'APROVADA')
      AND v.capturado_em <= v_referencia + interval '2 minutes'
      AND v.valido_ate >= v_referencia
    ORDER BY v.capturado_em DESC
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    IF v_cfg.modo = 'PROVEDOR_REAL' AND v_cfg.exigir_para_aceite THEN
      RAISE EXCEPTION 'E necessaria uma verificacao biometrica real aprovada antes do aceite.';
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

DROP TRIGGER IF EXISTS aceites_epi_vincular_biometria ON public.aceites_epi;
CREATE TRIGGER aceites_epi_vincular_biometria
AFTER INSERT ON public.aceites_epi
FOR EACH ROW EXECUTE FUNCTION mcm_private.vincular_biometria_ao_aceite();

-- O modo real sera alimentado por um backend/Edge Function com credenciais do provedor.
-- Nao ha endpoint autenticado de INSERT real nesta fase para evitar falsificacao pelo navegador.

CREATE OR REPLACE FUNCTION public.verificar_integridade_biometria_aceite(_aceite_id UUID)
RETURNS TABLE (
  encontrado BOOLEAN,
  verificacao_id UUID,
  modo TEXT,
  verificacao_integra BOOLEAN,
  vinculo_integro BOOLEAN,
  integro BOOLEAN,
  verificado_em TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private, extensions
AS $$
DECLARE
  v_vinculo public.biometria_vinculos_aceite%ROWTYPE;
  v_verificacao public.biometria_verificacoes%ROWTYPE;
  v_secret_verificacao BYTEA;
  v_secret_vinculo BYTEA;
  v_payload_verificacao JSONB;
  v_payload_vinculo JSONB;
  v_hmac_verificacao TEXT;
  v_hmac_vinculo TEXT;
  v_verificacao_ok BOOLEAN;
  v_vinculo_ok BOOLEAN;
  v_obra_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  SELECT r.obra_id INTO v_obra_id
  FROM public.aceites_epi a
  JOIN public.retiradas r ON r.id = a.retirada_id
  WHERE a.id = _aceite_id;

  IF v_obra_id IS NULL THEN
    RAISE EXCEPTION 'Aceite nao encontrado.';
  END IF;

  IF NOT public.tem_acesso_obra(v_obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a este aceite.';
  END IF;

  SELECT * INTO v_vinculo
  FROM public.biometria_vinculos_aceite
  WHERE aceite_id = _aceite_id;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::UUID, NULL::TEXT, NULL::BOOLEAN, NULL::BOOLEAN, NULL::BOOLEAN, clock_timestamp();
    RETURN;
  END IF;

  SELECT * INTO v_verificacao
  FROM public.biometria_verificacoes
  WHERE id = v_vinculo.verificacao_id;

  IF NOT FOUND THEN
    RETURN QUERY SELECT true, v_vinculo.verificacao_id, NULL::TEXT, false, false, false, clock_timestamp();
    RETURN;
  END IF;

  SELECT segredo INTO v_secret_verificacao
  FROM mcm_private.integrity_keys
  WHERE version = v_verificacao.integrity_key_version;

  SELECT segredo INTO v_secret_vinculo
  FROM mcm_private.integrity_keys
  WHERE version = v_vinculo.integrity_key_version;

  IF v_secret_verificacao IS NULL OR v_secret_vinculo IS NULL THEN
    RETURN QUERY SELECT true, v_verificacao.id, v_verificacao.modo, false, false, false, clock_timestamp();
    RETURN;
  END IF;

  v_payload_verificacao := jsonb_build_object(
    'payload_version', v_verificacao.integrity_payload_version,
    'key_version', v_verificacao.integrity_key_version,
    'id', v_verificacao.id,
    'retirada_id', v_verificacao.retirada_id,
    'colaborador_id', v_verificacao.colaborador_id,
    'cadastro_id', v_verificacao.cadastro_id,
    'usuario_id', v_verificacao.usuario_id,
    'provedor', v_verificacao.provedor,
    'modo', v_verificacao.modo,
    'provider_transaction_id', v_verificacao.provider_transaction_id,
    'resultado', v_verificacao.resultado,
    'prova_vida_resultado', v_verificacao.prova_vida_resultado,
    'match_resultado', v_verificacao.match_resultado,
    'score', v_verificacao.score,
    'threshold', v_verificacao.threshold,
    'capturado_em', to_char(v_verificacao.capturado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'registrado_em', to_char(v_verificacao.registrado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'valido_ate', to_char(v_verificacao.valido_ate AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'metadados', v_verificacao.metadados
  );

  v_hmac_verificacao := encode(
    extensions.hmac(convert_to(v_payload_verificacao::text, 'UTF8'), v_secret_verificacao, 'sha256'),
    'hex'
  );

  v_payload_vinculo := jsonb_build_object(
    'payload_version', v_vinculo.integrity_payload_version,
    'key_version', v_vinculo.integrity_key_version,
    'aceite_id', v_vinculo.aceite_id,
    'verificacao_id', v_vinculo.verificacao_id,
    'vinculado_em', to_char(v_vinculo.vinculado_em AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
  );

  v_hmac_vinculo := encode(
    extensions.hmac(convert_to(v_payload_vinculo::text, 'UTF8'), v_secret_vinculo, 'sha256'),
    'hex'
  );

  v_verificacao_ok := extensions.digest(convert_to(v_hmac_verificacao, 'UTF8'), 'sha256') =
                      extensions.digest(convert_to(lower(v_verificacao.integrity_hmac), 'UTF8'), 'sha256');
  v_vinculo_ok := extensions.digest(convert_to(v_hmac_vinculo, 'UTF8'), 'sha256') =
                  extensions.digest(convert_to(lower(v_vinculo.integrity_hmac), 'UTF8'), 'sha256');

  RETURN QUERY SELECT
    true,
    v_verificacao.id,
    v_verificacao.modo,
    v_verificacao_ok,
    v_vinculo_ok,
    (v_verificacao_ok AND v_vinculo_ok),
    clock_timestamp();
END;
$$;

REVOKE ALL ON FUNCTION public.verificar_integridade_biometria_aceite(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verificar_integridade_biometria_aceite(UUID) TO authenticated;
