-- Etapa 6: operacao offline controlada.
-- A retirada precisa ser preparada enquanto o dispositivo esta online. A preparacao
-- preserva exatamente o snapshot exibido ao colaborador. Na sincronizacao, o backend
-- compara o snapshot preparado com o estado atual da retirada antes de registrar o aceite.

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

ALTER TABLE public.aceites_epi
  ADD COLUMN IF NOT EXISTS client_operation_id UUID;

CREATE UNIQUE INDEX IF NOT EXISTS uq_aceites_epi_client_operation_id
  ON public.aceites_epi(client_operation_id)
  WHERE client_operation_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.preparacoes_offline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  retirada_id UUID NOT NULL REFERENCES public.retiradas(id) ON DELETE RESTRICT,
  usuario_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  obra_id UUID NOT NULL REFERENCES public.obras(id) ON DELETE RESTRICT,
  snapshot JSONB NOT NULL,
  snapshot_hash TEXT NOT NULL CHECK (snapshot_hash ~ '^[0-9a-f]{64}$'),
  preparado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  valido_ate TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'ATIVA' CHECK (status IN ('ATIVA', 'CONSUMIDA', 'INVALIDADA')),
  consumido_em TIMESTAMPTZ,
  client_operation_id UUID
);

CREATE INDEX IF NOT EXISTS idx_preparacoes_offline_usuario_status
  ON public.preparacoes_offline(usuario_id, status, preparado_em DESC);
CREATE INDEX IF NOT EXISTS idx_preparacoes_offline_retirada
  ON public.preparacoes_offline(retirada_id, preparado_em DESC);
CREATE UNIQUE INDEX IF NOT EXISTS uq_preparacoes_offline_client_operation_id
  ON public.preparacoes_offline(client_operation_id)
  WHERE client_operation_id IS NOT NULL;

ALTER TABLE public.preparacoes_offline ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.preparacoes_offline TO authenticated;
GRANT ALL ON public.preparacoes_offline TO service_role;
REVOKE INSERT, UPDATE, DELETE ON public.preparacoes_offline FROM authenticated, anon;

DROP POLICY IF EXISTS "preparacoes_offline_select" ON public.preparacoes_offline;
CREATE POLICY "preparacoes_offline_select"
ON public.preparacoes_offline FOR SELECT TO authenticated
USING (
  public.is_qsms_admin()
  OR (
    usuario_id = auth.uid()
    AND public.tem_acesso_obra(obra_id)
  )
);



-- Aceites online da nova interface tambem carregam um identificador de operacao no
-- metadata. O trigger copia esse UUID para a coluna indexada, tornando o registro
-- idempotente mesmo se a resposta ao navegador se perder durante uma queda de rede.
CREATE OR REPLACE FUNCTION mcm_private.preencher_client_operation_id_aceite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_operation TEXT;
BEGIN
  IF NEW.client_operation_id IS NULL THEN
    v_operation := NEW.metadados->>'client_operation_id';
    IF v_operation IS NOT NULL
       AND v_operation ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
      NEW.client_operation_id := v_operation::UUID;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS aceites_preencher_client_operation_id ON public.aceites_epi;
CREATE TRIGGER aceites_preencher_client_operation_id
BEFORE INSERT ON public.aceites_epi
FOR EACH ROW EXECUTE FUNCTION mcm_private.preencher_client_operation_id_aceite();

-- Qualquer aceite definitivo encerra preparacoes ainda ativas da mesma retirada,
-- inclusive quando a coleta foi concluida online depois de o dispositivo ter sido preparado.
CREATE OR REPLACE FUNCTION mcm_private.encerrar_preparacoes_offline_apos_aceite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.preparacoes_offline
  SET status = 'CONSUMIDA',
      consumido_em = COALESCE(consumido_em, NEW.registrado_em_servidor)
  WHERE retirada_id = NEW.retirada_id
    AND status = 'ATIVA';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS aceites_encerrar_preparacoes_offline ON public.aceites_epi;
CREATE TRIGGER aceites_encerrar_preparacoes_offline
AFTER INSERT ON public.aceites_epi
FOR EACH ROW EXECUTE FUNCTION mcm_private.encerrar_preparacoes_offline_apos_aceite();

-- Centraliza a construcao do snapshot usado no modo offline. O formato e o mesmo
-- adotado nos aceites online da Etapa 3.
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
    'termo_versao', 'EPI_RECEBIMENTO_V1',
    'termo_texto', 'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.'
  )
  FROM public.retiradas r
  JOIN public.obras o ON o.id = r.obra_id
  JOIN public.colaboradores c ON c.id = r.colaborador_id
  WHERE r.id = _retirada_id;
$$;

REVOKE ALL ON FUNCTION mcm_private.montar_snapshot_retirada(UUID) FROM PUBLIC, anon, authenticated;

-- Prepara uma retirada para uso offline por ate 7 dias. Se ja existir uma preparacao
-- ativa para o mesmo usuario e o mesmo snapshot, ela e reutilizada.
CREATE OR REPLACE FUNCTION public.preparar_retirada_offline(_retirada_id UUID)
RETURNS TABLE (
  preparacao_id UUID,
  retirada_id UUID,
  snapshot JSONB,
  snapshot_hash TEXT,
  preparado_em TIMESTAMPTZ,
  valido_ate TIMESTAMPTZ,
  substitui_aceite_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_retirada public.retiradas%ROWTYPE;
  v_snapshot JSONB;
  v_snapshot_hash TEXT;
  v_existente public.preparacoes_offline%ROWTYPE;
  v_preparacao_id UUID := gen_random_uuid();
  v_preparado_em TIMESTAMPTZ := clock_timestamp();
  v_valido_ate TIMESTAMPTZ := v_preparado_em + interval '7 days';
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem preparar retiradas para uso offline.';
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas r
  WHERE r.id = _retirada_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Retirada nao encontrada.';
  END IF;

  IF NOT public.tem_acesso_obra(v_retirada.obra_id) THEN
    RAISE EXCEPTION 'Voce nao possui acesso a obra desta retirada.';
  END IF;

  IF v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    RAISE EXCEPTION 'Somente retiradas aguardando aceite podem ser preparadas para uso offline.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.aceites_epi a WHERE a.retirada_id = _retirada_id) THEN
    RAISE EXCEPTION 'Esta retirada ja possui aceite registrado.';
  END IF;

  v_snapshot := mcm_private.montar_snapshot_retirada(_retirada_id);
  IF v_snapshot IS NULL THEN
    RAISE EXCEPTION 'Nao foi possivel montar o snapshot da retirada.';
  END IF;

  v_snapshot_hash := encode(
    extensions.digest(convert_to(v_snapshot::text, 'UTF8'), 'sha256'),
    'hex'
  );

  -- Invalidar preparacoes locais anteriores se o conteudo da retirada mudou.
  UPDATE public.preparacoes_offline p
  SET status = 'INVALIDADA'
  WHERE p.retirada_id = _retirada_id
    AND p.usuario_id = auth.uid()
    AND p.status = 'ATIVA'
    AND p.snapshot_hash <> v_snapshot_hash;

  SELECT * INTO v_existente
  FROM public.preparacoes_offline p
  WHERE p.retirada_id = _retirada_id
    AND p.usuario_id = auth.uid()
    AND p.status = 'ATIVA'
    AND p.snapshot_hash = v_snapshot_hash
    AND p.valido_ate > v_preparado_em
  ORDER BY p.preparado_em DESC
  LIMIT 1;

  IF FOUND THEN
    RETURN QUERY SELECT
      v_existente.id,
      v_existente.retirada_id,
      v_existente.snapshot,
      v_existente.snapshot_hash,
      v_existente.preparado_em,
      v_existente.valido_ate,
      v_retirada.substitui_aceite_id;
    RETURN;
  END IF;

  INSERT INTO public.preparacoes_offline (
    id,
    retirada_id,
    usuario_id,
    obra_id,
    snapshot,
    snapshot_hash,
    preparado_em,
    valido_ate
  ) VALUES (
    v_preparacao_id,
    _retirada_id,
    auth.uid(),
    v_retirada.obra_id,
    v_snapshot,
    v_snapshot_hash,
    v_preparado_em,
    v_valido_ate
  );

  INSERT INTO public.eventos_aceite (
    retirada_id,
    tipo_evento,
    usuario_id,
    data_hora,
    dados_adicionais
  ) VALUES (
    _retirada_id,
    'PREPARACAO_OFFLINE_CRIADA',
    auth.uid(),
    v_preparado_em,
    jsonb_build_object(
      'preparacao_id', v_preparacao_id,
      'snapshot_hash', v_snapshot_hash,
      'valido_ate', v_valido_ate
    )
  );

  RETURN QUERY SELECT
    v_preparacao_id,
    _retirada_id,
    v_snapshot,
    v_snapshot_hash,
    v_preparado_em,
    v_valido_ate,
    v_retirada.substitui_aceite_id;
END;
$$;

REVOKE ALL ON FUNCTION public.preparar_retirada_offline(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.preparar_retirada_offline(UUID) TO authenticated;

-- Sincroniza um aceite capturado sem conectividade. A funcao e idempotente pelo
-- client_operation_id e recusa a sincronizacao se a retirada mudou desde a preparacao.
CREATE OR REPLACE FUNCTION public.registrar_aceite_epi_offline(
  _preparacao_id UUID,
  _client_operation_id UUID,
  _assinatura_arquivo TEXT,
  _assinatura_hash TEXT,
  _assinado_em_dispositivo TIMESTAMPTZ,
  _user_agent TEXT DEFAULT NULL,
  _metadados JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
  aceite_id UUID,
  protocolo TEXT,
  sincronizacao_status TEXT,
  mensagem TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, mcm_private
AS $$
DECLARE
  v_preparacao public.preparacoes_offline%ROWTYPE;
  v_retirada public.retiradas%ROWTYPE;
  v_aceite_existente public.aceites_epi%ROWTYPE;
  v_aceite_id UUID := gen_random_uuid();
  v_protocolo TEXT;
  v_snapshot_atual JSONB;
  v_snapshot_hash_atual TEXT;
  v_headers JSONB := '{}'::jsonb;
  v_ip TEXT;
  v_registrado_em TIMESTAMPTZ := clock_timestamp();
  v_key_version INTEGER;
  v_integrity_hmac TEXT;
  v_metadados JSONB;
  v_termo_versao TEXT;
  v_termo_texto TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuario nao autenticado.';
  END IF;

  IF _client_operation_id IS NULL THEN
    RAISE EXCEPTION 'Identificador da operacao offline e obrigatorio.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.perfil = 'ALMOXARIFE' AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem sincronizar aceites offline.';
  END IF;

  -- Idempotencia: se a mesma operacao ja foi sincronizada por este usuario,
  -- devolver o aceite existente sem criar uma segunda evidencia.
  SELECT * INTO v_aceite_existente
  FROM public.aceites_epi a
  WHERE a.confirmado_por = auth.uid()
    AND (
      a.client_operation_id = _client_operation_id
      OR a.metadados->>'client_operation_id' = _client_operation_id::text
    )
  ORDER BY a.registrado_em_servidor DESC
  LIMIT 1;

  IF FOUND THEN
    RETURN QUERY SELECT
      v_aceite_existente.id,
      v_aceite_existente.protocolo,
      'JA_SINCRONIZADO'::TEXT,
      'Esta operacao offline ja havia sido sincronizada.'::TEXT;
    RETURN;
  END IF;

  SELECT * INTO v_preparacao
  FROM public.preparacoes_offline p
  WHERE p.id = _preparacao_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Preparacao offline nao encontrada.';
  END IF;

  IF v_preparacao.usuario_id <> auth.uid() THEN
    RAISE EXCEPTION 'Esta preparacao offline pertence a outro usuario.';
  END IF;

  IF NOT public.tem_acesso_obra(v_preparacao.obra_id) THEN
    RAISE EXCEPTION 'Seu acesso a obra desta retirada nao esta mais ativo.';
  END IF;

  IF v_preparacao.status = 'CONSUMIDA' THEN
    SELECT * INTO v_aceite_existente
    FROM public.aceites_epi a
    WHERE a.retirada_id = v_preparacao.retirada_id;

    IF FOUND AND (
      v_aceite_existente.client_operation_id = _client_operation_id
      OR v_aceite_existente.metadados->>'client_operation_id' = _client_operation_id::text
    ) THEN
      RETURN QUERY SELECT
        v_aceite_existente.id,
        v_aceite_existente.protocolo,
        'JA_SINCRONIZADO'::TEXT,
        'Esta operacao offline ja havia sido sincronizada.'::TEXT;
      RETURN;
    END IF;

    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'CONFLITO'::TEXT,
      'A preparacao offline ja foi consumida por outra operacao.'::TEXT;
    RETURN;
  END IF;

  IF v_preparacao.status <> 'ATIVA' THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'PREPARACAO_INVALIDA'::TEXT,
      'A preparacao offline nao esta mais ativa. Prepare a retirada novamente e colete nova assinatura.'::TEXT;
    RETURN;
  END IF;

  IF v_preparacao.valido_ate < v_registrado_em THEN
    UPDATE public.preparacoes_offline SET status = 'INVALIDADA' WHERE id = v_preparacao.id;
    INSERT INTO public.eventos_aceite (
      retirada_id, tipo_evento, usuario_id, data_hora, dados_adicionais
    ) VALUES (
      v_preparacao.retirada_id,
      'SINCRONIZACAO_OFFLINE_RECUSADA',
      auth.uid(),
      v_registrado_em,
      jsonb_build_object('motivo', 'PREPARACAO_EXPIRADA', 'preparacao_id', v_preparacao.id)
    );
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'PREPARACAO_EXPIRADA'::TEXT,
      'A preparacao offline expirou. Reconecte, prepare a retirada novamente e colete nova assinatura.'::TEXT;
    RETURN;
  END IF;

  SELECT * INTO v_retirada
  FROM public.retiradas r
  WHERE r.id = v_preparacao.retirada_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'CONFLITO'::TEXT,
      'A retirada vinculada a preparacao nao foi encontrada.'::TEXT;
    RETURN;
  END IF;

  IF v_retirada.status <> 'AGUARDANDO_ACEITE' THEN
    SELECT * INTO v_aceite_existente
    FROM public.aceites_epi a
    WHERE a.retirada_id = v_retirada.id;

    IF FOUND AND (
      v_aceite_existente.client_operation_id = _client_operation_id
      OR v_aceite_existente.metadados->>'client_operation_id' = _client_operation_id::text
    ) THEN
      RETURN QUERY SELECT v_aceite_existente.id, v_aceite_existente.protocolo,
        'JA_SINCRONIZADO'::TEXT, 'Esta operacao offline ja havia sido sincronizada.'::TEXT;
      RETURN;
    END IF;

    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'CONFLITO'::TEXT,
      'A retirada deixou de estar aguardando aceite enquanto o dispositivo estava offline.'::TEXT;
    RETURN;
  END IF;

  v_snapshot_atual := mcm_private.montar_snapshot_retirada(v_retirada.id);
  v_snapshot_hash_atual := encode(
    extensions.digest(convert_to(v_snapshot_atual::text, 'UTF8'), 'sha256'),
    'hex'
  );

  IF v_snapshot_hash_atual <> v_preparacao.snapshot_hash THEN
    UPDATE public.preparacoes_offline SET status = 'INVALIDADA' WHERE id = v_preparacao.id;
    INSERT INTO public.eventos_aceite (
      retirada_id, tipo_evento, usuario_id, data_hora, dados_adicionais
    ) VALUES (
      v_retirada.id,
      'SINCRONIZACAO_OFFLINE_RECUSADA',
      auth.uid(),
      v_registrado_em,
      jsonb_build_object(
        'motivo', 'SNAPSHOT_ALTERADO',
        'preparacao_id', v_preparacao.id,
        'snapshot_hash_preparado', v_preparacao.snapshot_hash,
        'snapshot_hash_atual', v_snapshot_hash_atual
      )
    );
    RETURN QUERY SELECT NULL::UUID, NULL::TEXT, 'CONFLITO_SNAPSHOT'::TEXT,
      'Os dados da retirada foram alterados depois da preparacao offline. A assinatura nao foi aplicada. E necessario coletar um novo aceite.'::TEXT;
    RETURN;
  END IF;

  IF _assinatura_arquivo IS NULL OR _assinatura_arquivo = ''
     OR _assinatura_arquivo NOT LIKE ('retiradas/' || v_retirada.id::text || '/%') THEN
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

  IF _assinado_em_dispositivo IS NULL THEN
    RAISE EXCEPTION 'Horario da coleta offline e obrigatorio.';
  END IF;

  SELECT version INTO v_key_version
  FROM mcm_private.integrity_keys
  WHERE ativo = true
  ORDER BY version DESC
  LIMIT 1;

  IF v_key_version IS NULL THEN
    RAISE EXCEPTION 'Nenhuma chave de integridade ativa foi encontrada.';
  END IF;

  BEGIN
    v_headers := COALESCE(current_setting('request.headers', true)::jsonb, '{}'::jsonb);
  EXCEPTION WHEN OTHERS THEN
    v_headers := '{}'::jsonb;
  END;

  v_ip := NULLIF(
    trim(split_part(COALESCE(v_headers->>'x-forwarded-for', v_headers->>'cf-connecting-ip', ''), ',', 1)),
    ''
  );

  v_protocolo := 'ACE-' || to_char(v_registrado_em, 'YYYYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  v_termo_versao := COALESCE(v_preparacao.snapshot->>'termo_versao', 'EPI_RECEBIMENTO_V1');
  v_termo_texto := COALESCE(
    v_preparacao.snapshot->>'termo_texto',
    'Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.'
  );

  v_metadados := COALESCE(_metadados, '{}'::jsonb) || jsonb_build_object(
    'offline', jsonb_build_object(
      'capturado_offline', true,
      'preparacao_id', v_preparacao.id,
      'client_operation_id', _client_operation_id,
      'preparado_em', v_preparacao.preparado_em,
      'valido_ate', v_preparacao.valido_ate,
      'snapshot_hash_preparado', v_preparacao.snapshot_hash,
      'sincronizado_em', v_registrado_em
    )
  );

  v_integrity_hmac := mcm_private.calcular_selo_aceite(
    v_aceite_id,
    v_retirada.id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_preparacao.snapshot,
    v_preparacao.snapshot_hash,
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
    selado_origem,
    client_operation_id
  ) VALUES (
    v_aceite_id,
    v_retirada.id,
    v_protocolo,
    v_termo_versao,
    v_termo_texto,
    v_preparacao.snapshot,
    v_preparacao.snapshot_hash,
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
    'REGISTRO',
    _client_operation_id
  );

  UPDATE public.retiradas
  SET status = 'CONCLUIDA'
  WHERE id = v_retirada.id;

  UPDATE public.preparacoes_offline
  SET status = 'CONSUMIDA',
      consumido_em = v_registrado_em,
      client_operation_id = _client_operation_id
  WHERE id = v_preparacao.id;

  INSERT INTO public.eventos_aceite (
    retirada_id, aceite_id, tipo_evento, usuario_id, data_hora, dados_adicionais
  ) VALUES
  (
    v_retirada.id,
    v_aceite_id,
    'ACEITE_CAPTURADO_OFFLINE',
    auth.uid(),
    _assinado_em_dispositivo,
    jsonb_build_object(
      'preparacao_id', v_preparacao.id,
      'client_operation_id', _client_operation_id,
      'snapshot_hash', v_preparacao.snapshot_hash,
      'registrado_posteriormente', true
    )
  ),
  (
    v_retirada.id,
    v_aceite_id,
    'ACEITE_REGISTRADO',
    auth.uid(),
    v_registrado_em,
    jsonb_build_object(
      'protocolo', v_protocolo,
      'assinatura_hash', lower(_assinatura_hash),
      'snapshot_hash', v_preparacao.snapshot_hash,
      'integrity_payload_version', 'ACEITE_HMAC_V1',
      'integrity_key_version', v_key_version,
      'selado_origem', 'REGISTRO',
      'assinado_em_dispositivo', _assinado_em_dispositivo,
      'origem_coleta', 'OFFLINE'
    )
  ),
  (
    v_retirada.id,
    v_aceite_id,
    'SINCRONIZACAO_OFFLINE_CONCLUIDA',
    auth.uid(),
    v_registrado_em,
    jsonb_build_object(
      'preparacao_id', v_preparacao.id,
      'client_operation_id', _client_operation_id,
      'capturado_em', _assinado_em_dispositivo,
      'sincronizado_em', v_registrado_em
    )
  );

  RETURN QUERY SELECT
    v_aceite_id,
    v_protocolo,
    'SINCRONIZADO'::TEXT,
    'Aceite offline sincronizado com sucesso.'::TEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_aceite_epi_offline(UUID, UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_aceite_epi_offline(UUID, UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT, JSONB) TO authenticated;
