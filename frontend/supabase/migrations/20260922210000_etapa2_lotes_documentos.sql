-- Etapa 2: documentos por lote, acesso seguro do almoxarife e confirmação em lote.

-- Um colaborador só pode ter uma ficha por lote.
CREATE UNIQUE INDEX IF NOT EXISTS documentos_lote_colaborador_unique
ON public.documentos (lote_id, colaborador_id);

-- Regra central: QSMS acessa qualquer lote; almoxarife apenas lotes ATIVOS/CONCLUIDOS
-- vinculados a uma de suas obras.
CREATE OR REPLACE FUNCTION public.pode_acessar_lote(_lote_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_qsms_admin() OR EXISTS (
    SELECT 1
    FROM public.lotes l
    JOIN public.usuarios_obras uo ON uo.obra_id = l.obra_id
    WHERE l.id = _lote_id
      AND l.status IN ('ATIVO', 'CONCLUIDO')
      AND uo.usuario_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.pode_acessar_lote(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_acessar_lote(UUID) TO authenticated, service_role;

-- Evita que um almoxarife acesse um lote em rascunho por URL direta.
DROP POLICY IF EXISTS "lotes_select" ON public.lotes;
CREATE POLICY "lotes_select" ON public.lotes FOR SELECT TO authenticated
USING (public.pode_acessar_lote(id));

DROP POLICY IF EXISTS "documentos_select" ON public.documentos;
CREATE POLICY "documentos_select" ON public.documentos FOR SELECT TO authenticated
USING (public.pode_acessar_lote(lote_id));

DROP POLICY IF EXISTS "eventos_select" ON public.eventos_documento;
CREATE POLICY "eventos_select" ON public.eventos_documento FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.documentos d
    WHERE d.id = documento_id
      AND public.pode_acessar_lote(d.lote_id)
  )
);

DROP POLICY IF EXISTS "eventos_insert" ON public.eventos_documento;
CREATE POLICY "eventos_insert" ON public.eventos_documento FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.documentos d
    WHERE d.id = documento_id
      AND public.pode_acessar_lote(d.lote_id)
  )
);

-- O PDF continua privado. QSMS possui as políticas administrativas já existentes;
-- esta política libera apenas leitura dos PDFs pertencentes a lotes acessíveis.
DROP POLICY IF EXISTS "documentos_bucket_lote_select" ON storage.objects;
CREATE POLICY "documentos_bucket_lote_select" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'documentos'
  AND (storage.foldername(name))[1] = 'lotes'
  AND EXISTS (
    SELECT 1
    FROM public.lotes l
    WHERE l.id::text = (storage.foldername(name))[2]
      AND public.pode_acessar_lote(l.id)
  )
);

-- Confirma várias entregas em uma única ação operacional, mas grava a evidência
-- individualmente em cada documento.
CREATE OR REPLACE FUNCTION public.confirmar_entregas_almoxarife(
  _documentos UUID[],
  _user_agent TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_agora TIMESTAMPTZ := now();
  v_confirmados INTEGER := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.perfil = 'ALMOXARIFE'
      AND p.ativo = true
  ) THEN
    RAISE EXCEPTION 'Apenas almoxarifes ativos podem confirmar entregas.';
  END IF;

  IF COALESCE(array_length(_documentos, 1), 0) = 0 THEN
    RETURN 0;
  END IF;

  WITH elegiveis AS (
    SELECT d.id
    FROM public.documentos d
    WHERE d.id = ANY(_documentos)
      AND d.status = 'AGUARDANDO_ALMOXARIFE'
      AND public.pode_acessar_lote(d.lote_id)
    FOR UPDATE
  ), atualizados AS (
    UPDATE public.documentos d
    SET status = 'AGUARDANDO_COLABORADOR',
        confirmado_almoxarife_por = auth.uid(),
        confirmado_almoxarife_em = v_agora
    FROM elegiveis e
    WHERE d.id = e.id
    RETURNING d.id
  )
  INSERT INTO public.eventos_documento (
    documento_id,
    tipo_evento,
    usuario_id,
    data_hora,
    user_agent,
    dados_adicionais
  )
  SELECT
    a.id,
    'ALMOXARIFE_CONFIRMOU',
    auth.uid(),
    v_agora,
    _user_agent,
    jsonb_build_object('origem', 'confirmacao_em_lote')
  FROM atualizados a;

  GET DIAGNOSTICS v_confirmados = ROW_COUNT;
  RETURN v_confirmados;
END;
$$;

REVOKE ALL ON FUNCTION public.confirmar_entregas_almoxarife(UUID[], TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.confirmar_entregas_almoxarife(UUID[], TEXT) TO authenticated;
