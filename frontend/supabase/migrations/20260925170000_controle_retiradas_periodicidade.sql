-- Controle enxuto de periodicidade das retiradas de EPI.
-- SIGOB continua sendo a origem das retiradas; a Central classifica cada item
-- conforme a severidade da obra e a matriz de periodicidade administrada pelo QSMS.

ALTER TABLE public.obras
  ADD COLUMN IF NOT EXISTS severidade SMALLINT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'obras_severidade_check'
  ) THEN
    ALTER TABLE public.obras
      ADD CONSTRAINT obras_severidade_check
      CHECK (severidade IS NULL OR severidade BETWEEN 1 AND 5);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.epi_periodicidades (
  codigo_item TEXT PRIMARY KEY,
  descricao_item TEXT NOT NULL,
  severidade_1_dias INTEGER NOT NULL CHECK (severidade_1_dias > 0),
  severidade_2_dias INTEGER NOT NULL CHECK (severidade_2_dias > 0),
  severidade_3_dias INTEGER NOT NULL CHECK (severidade_3_dias > 0),
  severidade_4_dias INTEGER NOT NULL CHECK (severidade_4_dias > 0),
  severidade_5_dias INTEGER NOT NULL CHECK (severidade_5_dias > 0),
  ativo BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.retirada_item_controle (
  retirada_item_id UUID PRIMARY KEY REFERENCES public.retirada_itens(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('PRIMEIRA_RETIRADA', 'DENTRO_PRAZO', 'ANTECIPADA', 'SEM_REGRA')),
  severidade_aplicada SMALLINT CHECK (severidade_aplicada IS NULL OR severidade_aplicada BETWEEN 1 AND 5),
  periodicidade_dias INTEGER CHECK (periodicidade_dias IS NULL OR periodicidade_dias > 0),
  retirada_anterior_em TIMESTAMPTZ,
  retirada_permitida_em TIMESTAMPTZ,
  dias_antecipacao INTEGER CHECK (dias_antecipacao IS NULL OR dias_antecipacao >= 0),
  motivo TEXT,
  calculado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.epi_periodicidades TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.epi_periodicidades TO authenticated;
GRANT SELECT ON public.retirada_item_controle TO authenticated;
GRANT ALL ON public.epi_periodicidades, public.retirada_item_controle TO service_role;

ALTER TABLE public.epi_periodicidades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retirada_item_controle ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "epi_periodicidades_select" ON public.epi_periodicidades;
CREATE POLICY "epi_periodicidades_select" ON public.epi_periodicidades FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "epi_periodicidades_admin_insert" ON public.epi_periodicidades;
CREATE POLICY "epi_periodicidades_admin_insert" ON public.epi_periodicidades FOR INSERT TO authenticated
WITH CHECK (public.is_qsms_admin());

DROP POLICY IF EXISTS "epi_periodicidades_admin_update" ON public.epi_periodicidades;
CREATE POLICY "epi_periodicidades_admin_update" ON public.epi_periodicidades FOR UPDATE TO authenticated
USING (public.is_qsms_admin()) WITH CHECK (public.is_qsms_admin());

DROP POLICY IF EXISTS "epi_periodicidades_admin_delete" ON public.epi_periodicidades;
CREATE POLICY "epi_periodicidades_admin_delete" ON public.epi_periodicidades FOR DELETE TO authenticated
USING (public.is_qsms_admin());

DROP POLICY IF EXISTS "retirada_item_controle_select" ON public.retirada_item_controle;
CREATE POLICY "retirada_item_controle_select" ON public.retirada_item_controle FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.retirada_itens ri
    JOIN public.retiradas r ON r.id = ri.retirada_id
    WHERE ri.id = retirada_item_id
      AND public.tem_acesso_obra(r.obra_id)
  )
);

CREATE OR REPLACE FUNCTION mcm_private.recalcular_controle_item(_item_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_item public.retirada_itens%ROWTYPE;
  v_retirada public.retiradas%ROWTYPE;
  v_severidade SMALLINT;
  v_regra public.epi_periodicidades%ROWTYPE;
  v_periodicidade INTEGER;
  v_anterior TIMESTAMPTZ;
  v_permitida TIMESTAMPTZ;
  v_status TEXT;
  v_dias_antecipacao INTEGER;
  v_motivo TEXT;
BEGIN
  SELECT * INTO v_item FROM public.retirada_itens WHERE id = _item_id;
  IF NOT FOUND THEN
    DELETE FROM public.retirada_item_controle WHERE retirada_item_id = _item_id;
    RETURN;
  END IF;

  SELECT * INTO v_retirada FROM public.retiradas WHERE id = v_item.retirada_id;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT severidade INTO v_severidade FROM public.obras WHERE id = v_retirada.obra_id;

  IF NULLIF(btrim(COALESCE(v_item.codigo_item, '')), '') IS NULL THEN
    v_status := 'SEM_REGRA';
    v_motivo := 'CODIGO_AUSENTE';
  ELSIF v_severidade IS NULL THEN
    v_status := 'SEM_REGRA';
    v_motivo := 'OBRA_SEM_SEVERIDADE';
  ELSE
    SELECT * INTO v_regra
    FROM public.epi_periodicidades
    WHERE codigo_item = btrim(v_item.codigo_item)
      AND ativo = true;

    IF NOT FOUND THEN
      v_status := 'SEM_REGRA';
      v_motivo := 'EPI_SEM_PERIODICIDADE';
    ELSE
      v_periodicidade := CASE v_severidade
        WHEN 1 THEN v_regra.severidade_1_dias
        WHEN 2 THEN v_regra.severidade_2_dias
        WHEN 3 THEN v_regra.severidade_3_dias
        WHEN 4 THEN v_regra.severidade_4_dias
        WHEN 5 THEN v_regra.severidade_5_dias
      END;

      SELECT r2.data_retirada
      INTO v_anterior
      FROM public.retirada_itens ri2
      JOIN public.retiradas r2 ON r2.id = ri2.retirada_id
      WHERE r2.colaborador_id = v_retirada.colaborador_id
        AND r2.status <> 'CANCELADA'
        AND ri2.id <> v_item.id
        AND btrim(COALESCE(ri2.codigo_item, '')) = btrim(v_item.codigo_item)
        AND (
          r2.data_retirada < v_retirada.data_retirada
          OR (
            r2.data_retirada = v_retirada.data_retirada
            AND (
              r2.created_at < v_retirada.created_at
              OR (r2.created_at = v_retirada.created_at AND r2.id::text < v_retirada.id::text)
            )
          )
        )
      ORDER BY r2.data_retirada DESC, r2.created_at DESC, r2.id DESC
      LIMIT 1;

      IF v_anterior IS NULL THEN
        v_status := 'PRIMEIRA_RETIRADA';
      ELSE
        v_permitida := v_anterior + make_interval(days => v_periodicidade);
        IF v_retirada.data_retirada >= v_permitida THEN
          v_status := 'DENTRO_PRAZO';
          v_dias_antecipacao := 0;
        ELSE
          v_status := 'ANTECIPADA';
          v_dias_antecipacao := GREATEST(
            1,
            CEIL(EXTRACT(EPOCH FROM (v_permitida - v_retirada.data_retirada)) / 86400.0)::INTEGER
          );
        END IF;
      END IF;
    END IF;
  END IF;

  INSERT INTO public.retirada_item_controle (
    retirada_item_id,
    status,
    severidade_aplicada,
    periodicidade_dias,
    retirada_anterior_em,
    retirada_permitida_em,
    dias_antecipacao,
    motivo,
    calculado_em
  ) VALUES (
    v_item.id,
    v_status,
    v_severidade,
    v_periodicidade,
    v_anterior,
    v_permitida,
    v_dias_antecipacao,
    v_motivo,
    clock_timestamp()
  )
  ON CONFLICT (retirada_item_id) DO UPDATE SET
    status = EXCLUDED.status,
    severidade_aplicada = EXCLUDED.severidade_aplicada,
    periodicidade_dias = EXCLUDED.periodicidade_dias,
    retirada_anterior_em = EXCLUDED.retirada_anterior_em,
    retirada_permitida_em = EXCLUDED.retirada_permitida_em,
    dias_antecipacao = EXCLUDED.dias_antecipacao,
    motivo = EXCLUDED.motivo,
    calculado_em = EXCLUDED.calculado_em;
END;
$$;

REVOKE ALL ON FUNCTION mcm_private.recalcular_controle_item(UUID) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION mcm_private.recalcular_controle_chave(_colaborador_id UUID, _codigo_item TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF _colaborador_id IS NULL OR NULLIF(btrim(COALESCE(_codigo_item, '')), '') IS NULL THEN
    RETURN;
  END IF;

  FOR v_id IN
    SELECT ri.id
    FROM public.retirada_itens ri
    JOIN public.retiradas r ON r.id = ri.retirada_id
    WHERE r.colaborador_id = _colaborador_id
      AND btrim(COALESCE(ri.codigo_item, '')) = btrim(_codigo_item)
    ORDER BY r.data_retirada, r.created_at, r.id, ri.created_at, ri.id
  LOOP
    PERFORM mcm_private.recalcular_controle_item(v_id);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION mcm_private.recalcular_controle_chave(UUID, TEXT) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION mcm_private.atualizar_controle_apos_item()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_colaborador UUID;
BEGIN
  SELECT colaborador_id INTO v_colaborador
  FROM public.retiradas
  WHERE id = NEW.retirada_id;

  PERFORM mcm_private.recalcular_controle_chave(v_colaborador, NEW.codigo_item);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retirada_item_atualizar_controle ON public.retirada_itens;
CREATE TRIGGER retirada_item_atualizar_controle
AFTER INSERT OR UPDATE OF codigo_item, retirada_id ON public.retirada_itens
FOR EACH ROW EXECUTE FUNCTION mcm_private.atualizar_controle_apos_item();

CREATE OR REPLACE FUNCTION mcm_private.recalcular_controle_apos_retirada()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_codigo TEXT;
BEGIN
  FOR v_codigo IN
    SELECT DISTINCT ri.codigo_item
    FROM public.retirada_itens ri
    WHERE ri.retirada_id = NEW.id
      AND NULLIF(btrim(COALESCE(ri.codigo_item, '')), '') IS NOT NULL
  LOOP
    PERFORM mcm_private.recalcular_controle_chave(OLD.colaborador_id, v_codigo);
    IF NEW.colaborador_id IS DISTINCT FROM OLD.colaborador_id THEN
      PERFORM mcm_private.recalcular_controle_chave(NEW.colaborador_id, v_codigo);
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS retiradas_recalcular_controle_periodicidade ON public.retiradas;
CREATE TRIGGER retiradas_recalcular_controle_periodicidade
AFTER UPDATE OF status, data_retirada, obra_id, colaborador_id ON public.retiradas
FOR EACH ROW EXECUTE FUNCTION mcm_private.recalcular_controle_apos_retirada();

CREATE OR REPLACE FUNCTION mcm_private.recalcular_controle_obra()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_item UUID;
BEGIN
  IF NEW.severidade IS NOT DISTINCT FROM OLD.severidade THEN RETURN NEW; END IF;
  FOR v_item IN
    SELECT ri.id
    FROM public.retirada_itens ri
    JOIN public.retiradas r ON r.id = ri.retirada_id
    WHERE r.obra_id = NEW.id
  LOOP
    PERFORM mcm_private.recalcular_controle_item(v_item);
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS obras_recalcular_controle_periodicidade ON public.obras;
CREATE TRIGGER obras_recalcular_controle_periodicidade
AFTER UPDATE OF severidade ON public.obras
FOR EACH ROW EXECUTE FUNCTION mcm_private.recalcular_controle_obra();

CREATE OR REPLACE FUNCTION mcm_private.recalcular_controle_regra()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, mcm_private
AS $$
DECLARE
  v_codigo TEXT;
  v_item UUID;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_codigo := OLD.codigo_item;
  ELSE
    v_codigo := NEW.codigo_item;
  END IF;

  FOR v_item IN
    SELECT ri.id
    FROM public.retirada_itens ri
    WHERE btrim(COALESCE(ri.codigo_item, '')) = btrim(v_codigo)
  LOOP
    PERFORM mcm_private.recalcular_controle_item(v_item);
  END LOOP;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS epi_periodicidades_recalcular_controle ON public.epi_periodicidades;
CREATE TRIGGER epi_periodicidades_recalcular_controle
AFTER INSERT OR UPDATE OR DELETE ON public.epi_periodicidades
FOR EACH ROW EXECUTE FUNCTION mcm_private.recalcular_controle_regra();

CREATE OR REPLACE FUNCTION mcm_private.marcar_periodicidade_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS epi_periodicidades_updated_at ON public.epi_periodicidades;
CREATE TRIGGER epi_periodicidades_updated_at
BEFORE UPDATE ON public.epi_periodicidades
FOR EACH ROW EXECUTE FUNCTION mcm_private.marcar_periodicidade_updated_at();

INSERT INTO public.epi_periodicidades (
  codigo_item, descricao_item,
  severidade_1_dias, severidade_2_dias, severidade_3_dias,
  severidade_4_dias, severidade_5_dias
) VALUES
  ('2163', 'Avental de raspa', 90, 180, 360, 720, 1080),
  ('55118', 'Blusão de segurança - risco químico', 90, 180, 180, 360, 720),
  ('56852', 'Blusão de Vaqueta c/fechamento frontal', 90, 180, 360, 720, 1080),
  ('31183', 'Blusão raspa c/ fechamento velcro', 90, 180, 360, 720, 1080),
  ('2168', 'Bota de borracha (Galocha)', 180, 180, 360, 720, 720),
  ('51230', 'Bota Manobreira PU/Borracha c/biqueira composite', 180, 180, 360, 720, 1080),
  ('32184', 'Bota PVC c/ bico e palmilha de aço', 180, 180, 360, 720, 1080),
  ('55213', 'Botina Antiperfurante c/Biqueira de Composite', 180, 180, 360, 720, 1080),
  ('52770', 'Botina Antitorção c/Biqueira de Composite', 180, 180, 360, 720, 1080),
  ('24875', 'Botina c/ bico e palmilha de aço + prot. metatarso', 180, 180, 360, 720, 1080),
  ('24174', 'Botina c/ biq de composite', 180, 180, 360, 720, 1080),
  ('2173', 'Botina com Bico e Palmilha de Aço', 180, 180, 360, 720, 1080),
  ('56212', 'Botina de segurança riscos quimicos e úmidos', 180, 180, 360, 720, 1080),
  ('48234', 'Busão de nylon para jatista resinado Azul', 180, 180, 360, 720, 1080),
  ('35406', 'Blusão de raspa para jatista', 90, 180, 360, 720, 1080),
  ('31690', 'Calça para eletrcista ATPV superior 8 CAl/cm²', 180, 180, 360, 720, 1080),
  ('19470', 'Calça Cinza Tipo Pijama anti-chama', 180, 180, 360, 720, 1080),
  ('2177', 'Calça de raspa', 90, 180, 360, 720, 1080),
  ('2186', 'Camisa de segurança risco 1 e 2 (antichama)', 180, 180, 360, 720, 1080),
  ('65114', 'Camisa de segurança risco 3 (antichama)', 180, 180, 360, 720, 1080),
  ('47489', 'Capa de chuva PVC forrada amarela c/ capuz', 180, 180, 360, 720, 1080),
  ('48236', 'Capacete com visor de vidro para jatista', 360, 360, 720, 1080, 1440),
  ('31832', 'Capacete de segurança', 360, 360, 720, 1080, 1440),
  ('34458', 'Capuz balaclava', 180, 180, 360, 720, 1080),
  ('54356', 'Capuz conjugado com protetor facial', 180, 180, 360, 720, 1080),
  ('56538', 'Capuz de proteção parcial química de PVC', 180, 180, 360, 720, 1080),
  ('51543', 'Capuz para Eletricistas Classe 4', 180, 180, 360, 720, 1080),
  ('44206', 'Capuz Risco 4 com capacete aclopado', 360, 360, 720, 1080, 1440),
  ('2192', 'Carneira p/ Capacete', 360, 360, 720, 1080, 1440),
  ('2196', 'Carneira para Mascara de Solda', 180, 180, 360, 720, 1080),
  ('18192', 'Cartucho 3M 6004 (Amônia)', 180, 180, 360, 720, 1080),
  ('64562', 'Cartucho de Vapor de Mercurio/Vapor Orgânico/Gas Acido', 180, 180, 360, 720, 1080),
  ('34964', 'Cartucho GA 3M 6002 (gases acidos)', 180, 180, 360, 720, 1080),
  ('2198', 'Cartuchos p/ vapores organicos 3M 6001', 180, 180, 360, 720, 1080),
  ('2199', 'Colete Refletivo tipo "X"', 180, 180, 360, 720, 1080),
  ('50607', 'Filtro 9000 ABEK STP 2 Face da Mascara Full Face', 30, 30, 90, 180, 360),
  ('2203', 'Filtro mecânico para máscara', 30, 30, 90, 180, 360),
  ('2204', 'Filtro combinado 3M 60933 p/gases acidos e material particulado', 30, 30, 90, 180, 360),
  ('30630', 'Filtro combinado AIR SAFETY Mod. A2B2E2K1P2 ref. 513084', 30, 30, 90, 180, 360),
  ('40778', 'Filtro de ar p/ capacete CMV ref. C6344-N', 30, 30, 90, 180, 360),
  ('31841', 'Filtro DRAGER p/ vapores organicos e gases acidos mod.VO/GA 6738026', 30, 30, 90, 180, 360),
  ('52037', 'Filtro Mecanico p/ mascara P2 N95', 30, 30, 90, 180, 360),
  ('34349', 'Filtro quimico AIR SAFETY Mod. A2B2E2K1 ref. 514157', 30, 30, 90, 180, 360),
  ('47937', 'Filtro quimico ALLTEC vapores organicos e gases acidos ref. CMC-1', 30, 30, 90, 180, 360),
  ('36238', 'Jaqueta de segurança confeccionada em Poliester', 180, 180, 360, 720, 1080),
  ('2209', 'Jugular para capacete', 360, 360, 720, 1080, 1440),
  ('59427', 'Lente de solda Azul 108X50mmn tonalidade n.11 BLUE SHADE', 180, 180, 360, 720, 1080),
  ('39912', 'Lente incolor p/ capacete jatista 8,5cmx16cmx4mm', 360, 360, 720, 1080, 1440),
  ('13822', 'Lente incolor XTR ref. S-700HS p/ oculos ampla visão Uvex STEALTH', 180, 180, 360, 720, 1080),
  ('30818', 'Lente incolor para protetor facial', 180, 180, 360, 720, 1080),
  ('34918', 'Luva  de segurança nitrilica', 30, 30, 90, 180, 360),
  ('58888', 'Luva alta tensão classe 2 tamanho 9,5 17000V 20KV', 30, 30, 90, 180, 360),
  ('29520', 'Luva alta tensão classe 4 tamanho 10,5 40KV CA 29771', 30, 30, 90, 180, 360),
  ('61124', 'Luva ANTI IMPACTO VAQUETA', 30, 30, 90, 180, 360),
  ('21950', 'Luva anti-vibração', 30, 30, 90, 180, 360),
  ('22057', 'Luva anticorte', 30, 30, 90, 180, 360),
  ('14557', 'Luva Argonista', 30, 30, 90, 180, 360),
  ('41691', 'Luva confeccionada em Aramida (Kevlar) 4 Fios modelo 9040/4', 30, 30, 90, 180, 360),
  ('37205', 'Luva criogênica temperatura -196ºC ref. MALWP CRYO GLOVES', 30, 30, 90, 180, 360),
  ('22109', 'Luva de algodão c/ latex', 30, 30, 90, 180, 360),
  ('14579', 'Luva de alta tensão 500V Classe 00', 30, 30, 90, 180, 360),
  ('18452', 'Luva de alta tensão classe 1 10KV 7500V', 30, 30, 90, 180, 360),
  ('22139', 'Luva de latex', 30, 30, 90, 180, 360),
  ('22082', 'Luva de latex p/ vidro e quimico', 30, 30, 90, 180, 360),
  ('21926', 'Luva de malha de aço', 30, 30, 90, 180, 360),
  ('49473', 'Luva de Malha Tricotada Pigmentada', 30, 30, 90, 180, 360),
  ('22155', 'Luva de nylon e elastano impermeavel', 30, 30, 90, 180, 360),
  ('52147', 'Luva de proteção p/ alto impacto', 30, 30, 90, 180, 360),
  ('31837', 'Luva de proteção SOGIMA BUFFALO 9121', 30, 30, 90, 180, 360),
  ('22499', 'Luva de PVC', 30, 30, 90, 180, 360),
  ('2219', 'Luva de Raspa', 30, 30, 90, 180, 360),
  ('53627', 'Luva de segurança isolante de borracha, cobertura p/ proteção', 30, 30, 90, 180, 360),
  ('51959', 'Luva de segurança isolante de borracha, Tipo II, classe II - M', 30, 30, 90, 180, 360),
  ('22103', 'Luva de silicone p/ alta temperatura', 30, 30, 90, 180, 360),
  ('65510', 'Luva de Vaqueta', 30, 30, 90, 180, 360),
  ('22028', 'Luva impermeavel', 30, 30, 90, 180, 360),
  ('34752', 'Luva isolante', 30, 30, 90, 180, 360),
  ('26281', 'Luva Kevlar', 30, 30, 90, 180, 360),
  ('22337', 'Luva latex c/ neoprene', 30, 30, 90, 180, 360),
  ('13136', 'Luva Latex MUCAMBO', 30, 30, 90, 180, 360),
  ('2226', 'Luva mão esquerda p/ jato de areia', 30, 30, 90, 180, 360),
  ('43959', 'Luva Mista Raspa/Vaqueta Cano Curto', 30, 30, 90, 180, 360),
  ('15840', 'Luva nitrilica s/ forro', 30, 30, 90, 180, 360),
  ('15843', 'Luva nitrilica c/ forro', 30, 30, 90, 180, 360),
  ('22012', 'Luva nylon e elastano', 30, 30, 90, 180, 360),
  ('22101', 'Luva p/ alta temperatura', 30, 30, 90, 180, 360),
  ('22095', 'Luva p/ baixa temperatura', 30, 30, 90, 180, 360),
  ('22921', 'Luva para proteção contra agentes mecânicos e químicos', 30, 30, 90, 180, 360),
  ('22175', 'Luva tricodada nylon', 30, 30, 90, 180, 360),
  ('22075', 'Luva tricotada c/ pu', 30, 30, 90, 180, 360),
  ('64394', 'Macacão de segurança (proteção contra químicos)', 90, 180, 360, 720, 1080),
  ('2233', 'Mangote de Raspa', 180, 180, 360, 720, 1080),
  ('14702', 'Mangote de vaqueta', 180, 180, 360, 720, 1080),
  ('57930', 'Mascara de Proteção Facial Acoplavel ao Capacete', 360, 360, 720, 1080, 1440),
  ('34388', 'Mascara de solda', 180, 180, 360, 720, 1080),
  ('2241', 'Mascara descartavel PFF1 c/ valvula', 1, 1, 15, 30, 60),
  ('14726', 'Mascara Descartavel PFF1 s/ valvula', 1, 1, 15, 30, 60),
  ('13048', 'Mascara Descartavel PFF2 c/ valvula', 1, 1, 15, 30, 60),
  ('48190', 'Mascara Descartavel PFF2 s/ valvula', 1, 1, 15, 30, 60),
  ('29515', 'Oculos ampla visão', 60, 90, 180, 360, 720),
  ('15205', 'Oculos ampla visão mini', 60, 90, 180, 360, 720),
  ('26102', 'Oculos de segurança modelo CAYMAN', 60, 90, 180, 360, 720),
  ('13049', 'Oculos de segurança', 60, 90, 180, 360, 720),
  ('2257', 'Oculos de segurança com grau', 60, 90, 180, 360, 720),
  ('30517', 'Oculos de segurança sobrepor', 60, 90, 180, 360, 720),
  ('2250', 'Oculos para maçariqueiro', 180, 180, 360, 720, 1080),
  ('40491', 'Perneira de PVC fechamento em velcro', 90, 180, 360, 720, 1080),
  ('35189', 'Perneira de PVC fechamento em velcro JOG CA 26453 ref. 3 talas preto', 180, 180, 360, 720, 1080),
  ('15128', 'Perneira de raspa', 90, 180, 360, 720, 1080),
  ('63163', 'Perneira em Vaqueta', 90, 180, 360, 720, 1080),
  ('13495', 'Protetor auricular do tipo plug', 30, 90, 180, 360, 720),
  ('16100', 'Protetor auricular tipo concha', 60, 90, 180, 360, 720),
  ('55497', 'Protetor facial', 180, 180, 360, 720, 1080),
  ('27081', 'Respirador de fuga (para portar)', 180, 180, 360, 720, 1080),
  ('37528', 'Respirador Semifacial', 90, 180, 360, 720, 1080),
  ('34195', 'Vestimenta tipo japona Tamanho', 90, 180, 360, 720, 1080),
  ('2286', 'Vidro Escuro p/ Oculos Maçariqueiro', 90, 180, 360, 720, 1080),
  ('2288', 'Vidro Escuro p/ Mascara de Solda', 90, 180, 360, 720, 1080),
  ('2292', 'Vidro Incolor p/ Mascara de Solda', 90, 180, 360, 720, 1080),
  ('2293', 'Vidro Incolor p/ Oculos Macariqueiro', 90, 180, 360, 720, 1080),
  ('48391', 'Visor da Mascara Full Face Completa RB Air Safety', 90, 180, 360, 720, 1080)
ON CONFLICT (codigo_item) DO UPDATE SET
  descricao_item = EXCLUDED.descricao_item,
  severidade_1_dias = EXCLUDED.severidade_1_dias,
  severidade_2_dias = EXCLUDED.severidade_2_dias,
  severidade_3_dias = EXCLUDED.severidade_3_dias,
  severidade_4_dias = EXCLUDED.severidade_4_dias,
  severidade_5_dias = EXCLUDED.severidade_5_dias,
  ativo = true;

-- Classifica também o histórico já existente, sem alterar os itens imutáveis dos aceites.
DO $$
DECLARE
  v_item UUID;
BEGIN
  FOR v_item IN SELECT id FROM public.retirada_itens LOOP
    PERFORM mcm_private.recalcular_controle_item(v_item);
  END LOOP;
END $$;

-- Inclui o resultado do controle no snapshot offline sem alterar o conteúdo original do EPI.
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
          'unidade', ri.unidade,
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
