-- Etapa 3: auditoria, imutabilidade e selo de integridade dos aceites.
-- Objetivos:
-- 1) impedir alteracao/exclusao de evidencias concluidas;
-- 2) manter historico append-only de eventos;
-- 3) selar cada aceite com HMAC-SHA256 calculado somente no backend;
-- 4) disponibilizar RPC de verificacao de integridade para o dossie de auditoria.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Segredo criptografico fora do schema exposto pela API.
CREATE SCHEMA IF NOT EXISTS mcm_private;
REVOKE ALL ON SCHEMA mcm_private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS mcm_private.integrity_keys (
  version INTEGER PRIMARY KEY,
  segredo BYTEA NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

REVOKE ALL ON TABLE mcm_private.integrity_keys FROM PUBLIC, anon, authenticated;

INSERT INTO mcm_private.integrity_keys (version, segredo, ativo)
SELECT 1, extensions.gen_random_bytes(32), true
WHERE NOT EXISTS (SELECT 1 FROM mcm_private.integrity_keys WHERE version = 1);

ALTER TABLE public.aceites_epi
  ADD COLUMN IF NOT EXISTS integrity_hmac TEXT,
  ADD COLUMN IF NOT EXISTS integrity_key_version INTEGER,
  ADD COLUMN IF NOT EXISTS integrity_payload_version TEXT,
  ADD COLUMN IF NOT EXISTS selado_em TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS selado_origem TEXT;

-- Payload canonico do selo. Nao inclui o proprio HMAC nem campos de selagem.
CREATE OR REPLACE FUNCTION mcm_private.calcular_selo_aceite(
  _id UUID,
  _retirada_id UUID,
  _protocolo TEXT,
  _termo_versao TEXT,
  _termo_texto TEXT,
  _snapshot JSONB,
  _snapshot_hash TEXT,
  _assinatura_arquivo TEXT,
  _assinatura_hash TEXT,
  _confirmado_por UUID,
  _assinado_em_dispositivo TIMESTAMPTZ,
  _registrado_em_servidor TIMESTAMPTZ,
  _ip TEXT,
  _user_agent TEXT,
  _metadados JSONB,
  _key_version INTEGER
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = mcm_private, public, extensions
AS $$
DECLARE
  v_secret BYTEA;
  v_payload JSONB;
BEGIN
  SELECT segredo INTO v_secret
  FROM mcm_private.integrity_keys
  WHERE version = _key_version;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Chave de integridade indisponivel.';
  END IF;

  v_payload := jsonb_build_object(
    'payload_version', 'ACEITE_HMAC_V1',
    'key_version', _key_version,
    'id', _id,
    'retirada_id', _retirada_id,
    'protocolo', _protocolo,
    'termo_versao', _termo_versao,
    'termo_texto', _termo_texto,
    'snapshot', _snapshot,
    'snapshot_hash', lower(_snapshot_hash),
    'assinatura_arquivo', _assinatura_arquivo,
    'assinatura_hash', lower(_assinatura_hash),
    'confirmado_por', _confirmado_por,
    'assinado_em_dispositivo', CASE
      WHEN _assinado_em_dispositivo IS NULL THEN NULL
      ELSE to_char(_assinado_em_dispositivo AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
    END,
    'registrado_em_servidor', to_char(_registrado_em_servidor AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
    'ip', _ip,
    'user_agent', _user_agent,
    'metadados', COALESCE(_metadados, '{}'::jsonb)
  );

  RETURN encode(
    extensions.hmac(convert_to(v_payload::text, 'UTF8'), v_secret, 'sha256'),
    'hex'
  );
END;
$$;

REVOKE ALL ON FUNCTION mcm_private.calcular_selo_aceite(
  UUID, UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, UUID,
  TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, JSONB, INTEGER
) FROM PUBLIC, anon, authenticated;

-- Sela aceites criados antes da Etapa 3. A origem deixa explicito que a selagem
-- foi estabelecida na migracao, e nao no instante historico do aceite.
UPDATE public.aceites_epi a
SET
  integrity_key_version = 1,
  integrity_payload_version = 'ACEITE_HMAC_V1',
  selado_em = now(),
  selado_origem = 'MIGRACAO_ETAPA3',
  integrity_hmac = mcm_private.calcular_selo_aceite(
    a.id,
    a.retirada_id,
    a.protocolo,
    a.termo_versao,
    a.termo_texto,
    a.snapshot,
    a.snapshot_hash,
    a.assinatura_arquivo,
    a.assinatura_hash,
    a.confirmado_por,
    a.assinado_em_dispositivo,
    a.registrado_em_servidor,
    a.ip,
    a.user_agent,
    a.metadados,
    1
  )
WHERE a.integrity_hmac IS NULL;

ALTER TABLE public.aceites_epi
  ALTER COLUMN integrity_hmac SET NOT NULL,
  ALTER COLUMN integrity_key_version SET NOT NULL,
  ALTER COLUMN integrity_payload_version SET NOT NULL,
  ALTER COLUMN selado_em SET NOT NULL,
  ALTER COLUMN selado_origem SET NOT NULL;

ALTER TABLE public.aceites_epi
  ALTER COLUMN integrity_key_version SET DEFAULT 1,
  ALTER COLUMN integrity_payload_version SET DEFAULT 'ACEITE_HMAC_V1',
  ALTER COLUMN selado_em SET DEFAULT now(),
  ALTER COLUMN selado_origem SET DEFAULT 'REGISTRO';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'aceites_epi_integrity_hmac_formato'
      AND conrelid = 'public.aceites_epi'::regclass
  ) THEN
    ALTER TABLE public.aceites_epi
      ADD CONSTRAINT aceites_epi_integrity_hmac_formato
      CHECK (integrity_hmac ~ '^[0-9a-f]{64}$');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'aceites_epi_selado_origem_valido'
      AND conrelid = 'public.aceites_epi'::regclass
  ) THEN
    ALTER TABLE public.aceites_epi
      ADD CONSTRAINT aceites_epi_selado_origem_valido
      CHECK (selado_origem IN ('REGISTRO', 'MIGRACAO_ETAPA3'));
  END IF;
END $$;

-- Historico existente: garante um evento de criacao para cada retirada.
INSERT INTO public.eventos_aceite (
  retirada_id,
  aceite_id,
  tipo_evento,
  usuario_id,
  data_hora,
  dados_adicionais
)
SELECT
  r.id,
  NULL,
  'RETIRADA_CRIADA',
  r.criado_por,
  r.created_at,
  jsonb_build_object('origem', r.origem, 'sigob_id', r.sigob_id)
FROM public.retiradas r
WHERE NOT EXISTS (
  SELECT 1
  FROM public.eventos_aceite e
  WHERE e.retirada_id = r.id AND e.tipo_evento = 'RETIRADA_CRIADA'
);

-- Registra que os aceites anteriores tiveram seu selo criado na migracao.
INSERT INTO public.eventos_aceite (
  retirada_id,
  aceite_id,
  tipo_evento,
  usuario_id,
  data_hora,
  dados_adicionais
)
SELECT
  a.retirada_id,
  a.id,
  'INTEGRIDADE_SELADA_MIGRACAO',
  NULL,
  a.selado_em,
  jsonb_build_object(
    'payload_version', a.integrity_payload_version,
    'key_version', a.integrity_key_version,
    'selado_origem', a.selado_origem
  )
FROM public.aceites_epi a
WHERE a.selado_origem = 'MIGRACAO_ETAPA3'
  AND NOT EXISTS (
    SELECT 1
    FROM public.eventos_aceite e
    WHERE e.aceite_id = a.id AND e.tipo_evento = 'INTEGRIDADE_SELADA_MIGRACAO'
  );

-- A partir daqui, evidencias e historico sao append-only.
CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_aceite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Aceite concluido e imutavel. Para corrigir, preserve o original e use um fluxo de invalidacao/substituicao.';
END;
$$;

DROP TRIGGER IF EXISTS aceites_epi_imutavel ON public.aceites_epi;
CREATE TRIGGER aceites_epi_imutavel
BEFORE UPDATE OR DELETE ON public.aceites_epi
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_aceite();

CREATE OR REPLACE FUNCTION mcm_private.bloquear_mutacao_evento()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Eventos de auditoria sao append-only e nao podem ser alterados ou excluidos.';
END;
$$;

DROP TRIGGER IF EXISTS eventos_aceite_append_only ON public.eventos_aceite;
CREATE TRIGGER eventos_aceite_append_only
BEFORE UPDATE OR DELETE ON public.eventos_aceite
FOR EACH ROW EXECUTE FUNCTION mcm_private.bloquear_mutacao_evento();

CREATE OR REPLACE FUNCTION mcm_private.proteger_retirada_concluida()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.status = 'CONCLUIDA' THEN
    RAISE EXCEPTION 'Retirada concluida e imutavel.';
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.status = 'CONCLUIDA' THEN
    RAISE EXCEPTION 'Retirada concluida e imutavel.';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retiradas_concluidas_imutaveis ON public.retiradas;
CREATE TRIGGER retiradas_concluidas_imutaveis
BEFORE UPDATE OR DELETE ON public.retiradas
FOR EACH ROW EXECUTE FUNCTION mcm_private.proteger_retirada_concluida();

CREATE OR REPLACE FUNCTION mcm_private.proteger_item_retirada_concluida()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status public.retirada_status;
  v_retirada_id UUID;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_retirada_id := NEW.retirada_id;
  ELSE
    v_retirada_id := OLD.retirada_id;
  END IF;

  SELECT status INTO v_status
  FROM public.retiradas
  WHERE id = v_retirada_id;

  IF v_status = 'CONCLUIDA' THEN
    RAISE EXCEPTION 'Itens de retirada concluida sao imutaveis.';
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.retirada_id IS DISTINCT FROM OLD.retirada_id THEN
    SELECT status INTO v_status
    FROM public.retiradas
    WHERE id = NEW.retirada_id;

    IF v_status = 'CONCLUIDA' THEN
      RAISE EXCEPTION 'Nao e permitido mover item para retirada concluida.';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retirada_itens_protegidos ON public.retirada_itens;
CREATE TRIGGER retirada_itens_protegidos
BEFORE INSERT OR UPDATE OR DELETE ON public.retirada_itens
FOR EACH ROW EXECUTE FUNCTION mcm_private.proteger_item_retirada_concluida();

-- Registra automaticamente novas retiradas no historico.
CREATE OR REPLACE FUNCTION mcm_private.auditar_criacao_retirada()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.eventos_aceite (
    retirada_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  ) VALUES (
    NEW.id,
    'RETIRADA_CRIADA',
    COALESCE(NEW.criado_por, auth.uid()),
    NEW.created_at,
    jsonb_build_object('origem', NEW.origem, 'sigob_id', NEW.sigob_id)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retiradas_auditar_criacao ON public.retiradas;
CREATE TRIGGER retiradas_auditar_criacao
AFTER INSERT ON public.retiradas
FOR EACH ROW EXECUTE FUNCTION mcm_private.auditar_criacao_retirada();

-- Evento idempotente disparado quando o almoxarife abre a coleta da retirada.
CREATE OR REPLACE FUNCTION public.registrar_inicio_coleta(_retirada_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_obra_id UUID;
  v_status public.retirada_status;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem iniciar a coleta.';
  END IF;

  SELECT obra_id, status INTO v_obra_id, v_status
  FROM public.retiradas
  WHERE id = _retirada_id;

  IF v_obra_id IS NULL THEN
    RAISE EXCEPTION 'Retirada nao encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a obra desta retirada.';
  END IF;

  IF v_status <> 'AGUARDANDO_ACEITE' THEN
    RETURN false;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.eventos_aceite
    WHERE retirada_id = _retirada_id AND tipo_evento = 'COLETA_INICIADA'
  ) THEN
    RETURN false;
  END IF;

  INSERT INTO public.eventos_aceite (
    retirada_id,
    tipo_evento,
    usuario_id,
    dados_adicionais
  ) VALUES (
    _retirada_id,
    'COLETA_INICIADA',
    auth.uid(),
    jsonb_build_object('canal', 'TELA_OBRA')
  );

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_inicio_coleta(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_inicio_coleta(UUID) TO authenticated;

-- Substitui a funcao da Etapa 2 para que todo novo aceite ja nasca selado.
CREATE OR REPLACE FUNCTION public.registrar_aceite_epi(
  _retirada_id UUID,
  _assinatura_arquivo TEXT,
  _assinatura_hash TEXT,
  _assinado_em_dispositivo TIMESTAMPTZ DEFAULT NULL,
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
  v_termo_versao CONSTANT TEXT := 'EPI_RECEBIMENTO_V1';
  v_termo_texto CONSTANT TEXT := 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.';
  v_snapshot JSONB;
  v_snapshot_hash TEXT;
  v_headers JSONB := '{}'::jsonb;
  v_ip TEXT;
  v_metadados JSONB := COALESCE(_metadados, '{}'::jsonb);
  v_registrado_em TIMESTAMPTZ := clock_timestamp();
  v_key_version INTEGER;
  v_integrity_hmac TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_key_version IS NULL THEN
    RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem registrar o aceite.';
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
    RAISE EXCEPTION 'Esta retirada nao esta disponivel para aceite.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.aceites_epi a WHERE a.retirada_id = _retirada_id) THEN
    RAISE EXCEPTION 'Esta retirada ja possui aceite registrado.';
  END IF;

  IF _assinatura_arquivo IS NULL OR _assinatura_arquivo = ''
     OR _assinatura_arquivo NOT LIKE ('retiradas/' || _retirada_id::text || '/%') THEN
    RAISE EXCEPTION 'Arquivo de assinatura invalido.';
  END IF;

  IF _assinatura_hash IS NULL OR lower(_assinatura_hash) !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Hash da assinatura invalido.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.objects o
    WHERE o.bucket_id = 'aceites' AND o.name = _assinatura_arquivo
  ) THEN
    RAISE EXCEPTION 'A assinatura enviada nao foi localizada.';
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
    'termo_texto', v_termo_texto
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

  v_integrity_hmac := mcm_private.calcular_selo_aceite(
    v_aceite_id,
    _retirada_id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_snapshot,
    v_snapshot_hash,
    _assinatura_arquivo,
    lower(_assinatura_hash),
    auth.uid(),
    _assinado_em_dispositivo,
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
    _assinatura_arquivo,
    lower(_assinatura_hash),
    auth.uid(),
    _assinado_em_dispositivo,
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
      'assinatura_hash', lower(_assinatura_hash),
      'snapshot_hash', v_snapshot_hash,
      'integrity_payload_version', 'ACEITE_HMAC_V1',
      'integrity_key_version', v_key_version,
      'selado_origem', 'REGISTRO',
      'assinado_em_dispositivo', _assinado_em_dispositivo
    )
  );

  RETURN QUERY SELECT v_aceite_id, v_protocolo;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_aceite_epi(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_aceite_epi(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) TO authenticated;

-- Verificacao feita no backend com a chave secreta. O cliente recebe apenas o resultado.
CREATE OR REPLACE FUNCTION public.verificar_integridade_aceite(_aceite_id UUID)
RETURNS TABLE (
  aceite_id UUID,
  protocolo TEXT,
  integro BOOLEAN,
  snapshot_hash_valido BOOLEAN,
  hmac_valido BOOLEAN,
  verificado_em TIMESTAMPTZ,
  status TEXT,
  detalhes JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_aceite public.aceites_epi%ROWTYPE;
  v_obra_id UUID;
  v_snapshot_hash_atual TEXT;
  v_hmac_atual TEXT;
  v_snapshot_ok BOOLEAN;
  v_hmac_ok BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  SELECT a, r.obra_id
  INTO v_aceite, v_obra_id
  FROM public.aceites_epi a
  JOIN public.retiradas r ON r.id = a.retirada_id
  WHERE a.id = _aceite_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Aceite nao encontrado.';
  END IF;

  IF NOT public.tem_acesso_obra(v_obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a este aceite.';
  END IF;

  v_snapshot_hash_atual := encode(
    extensions.digest(convert_to(v_aceite.snapshot::text, 'UTF8'), 'sha256'),
    'hex'
  );

  v_hmac_atual := mcm_private.calcular_selo_aceite(
    v_aceite.id,
    v_aceite.retirada_id,
    v_aceite.protocolo,
    v_aceite.termo_versao,
    v_aceite.termo_texto,
    v_aceite.snapshot,
    v_aceite.snapshot_hash,
    v_aceite.assinatura_arquivo,
    v_aceite.assinatura_hash,
    v_aceite.confirmado_por,
    v_aceite.assinado_em_dispositivo,
    v_aceite.registrado_em_servidor,
    v_aceite.ip,
    v_aceite.user_agent,
    v_aceite.metadados,
    v_aceite.integrity_key_version
  );

  v_snapshot_ok := extensions.digest(convert_to(v_snapshot_hash_atual, 'UTF8'), 'sha256')
                   = extensions.digest(convert_to(lower(v_aceite.snapshot_hash), 'UTF8'), 'sha256');
  v_hmac_ok := extensions.digest(convert_to(v_hmac_atual, 'UTF8'), 'sha256')
               = extensions.digest(convert_to(lower(v_aceite.integrity_hmac), 'UTF8'), 'sha256');

  RETURN QUERY SELECT
    v_aceite.id,
    v_aceite.protocolo,
    (v_snapshot_ok AND v_hmac_ok),
    v_snapshot_ok,
    v_hmac_ok,
    clock_timestamp(),
    CASE WHEN v_snapshot_ok AND v_hmac_ok THEN 'INTEGRO' ELSE 'DIVERGENCIA' END,
    jsonb_build_object(
      'payload_version', v_aceite.integrity_payload_version,
      'key_version', v_aceite.integrity_key_version,
      'selado_em', v_aceite.selado_em,
      'selado_origem', v_aceite.selado_origem
    );
END;
$$;

REVOKE ALL ON FUNCTION public.verificar_integridade_aceite(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verificar_integridade_aceite(UUID) TO authenticated;

-- Mantem o historico visivel apenas para quem ja possui acesso a obra.
DROP POLICY IF EXISTS "eventos_aceite_select" ON public.eventos_aceite;
CREATE POLICY "eventos_aceite_select" ON public.eventos_aceite FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.retiradas r
    WHERE r.id = retirada_id AND public.tem_acesso_obra(r.obra_id)
  )
);

REVOKE INSERT, UPDATE, DELETE ON public.eventos_aceite FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.aceites_epi FROM authenticated;
