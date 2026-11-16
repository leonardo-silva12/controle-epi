import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type EnvelopeLocal = {
  provider_transaction_id: string;
  re: string;
  capturado_em: string;
  resultado_local: "COMPATIVEL_NO_PILOTO" | "NAO_COMPATIVEL" | "APRESENTACAO_SUSPEITA" | "INCONCLUSIVO";
  similaridade: number;
  threshold: number;
  antifraude_score_1: number;
  antifraude_score_2: number;
  servico_versao: string;
  motivo_local?: string;
  assinatura: string;
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function fixed(value: number) {
  if (!Number.isFinite(value)) throw new Error("Resultado biometrico contem numero invalido.");
  return value.toFixed(6);
}

function canonicalizar(envelope: EnvelopeLocal) {
  return [
    "v1",
    envelope.provider_transaction_id,
    envelope.re,
    envelope.capturado_em,
    envelope.resultado_local,
    fixed(envelope.similaridade),
    fixed(envelope.threshold),
    fixed(envelope.antifraude_score_1),
    fixed(envelope.antifraude_score_2),
  ].join("|");
}

async function hmacHex(secret: string, mensagem: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const assinatura = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(mensagem)));
  return Array.from(assinatura).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function compararConstante(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return json(405, { erro: "Metodo nao permitido." });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const publicKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const segredo = Deno.env.get("MCM_BIOMETRIA_HMAC_SECRET");
    if (!supabaseUrl || !serviceRole || !publicKey || !segredo) {
      return json(500, { erro: "Backend biometrico incompleto. Verifique os segredos da funcao." });
    }

    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return json(401, { erro: "Usuario nao autenticado." });
    const token = authorization.slice("Bearer ".length);

    const authClient = createClient(supabaseUrl, publicKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) return json(401, { erro: "Sessao invalida." });
    const usuarioId = userData.user.id;

    const body = await req.json();
    const retiradaId = String(body?.retirada_id ?? "");
    const envelope = body?.envelope as EnvelopeLocal | undefined;
    if (!retiradaId || !envelope) return json(400, { erro: "Retirada ou resultado biometrico ausente." });

    if (!/^[a-f0-9]{32}$/i.test(envelope.provider_transaction_id ?? "")) {
      return json(400, { erro: "Identificador da transacao biometrica invalido." });
    }
    if (!/^[A-Za-z0-9_-]{1,32}$/.test(envelope.re ?? "")) return json(400, { erro: "RE invalido." });
    if (!/^[a-f0-9]{64}$/i.test(envelope.assinatura ?? "")) return json(400, { erro: "Assinatura biometrica invalida." });

    const capturaMs = Date.parse(envelope.capturado_em);
    const agora = Date.now();
    if (!Number.isFinite(capturaMs) || capturaMs > agora + 30_000 || agora - capturaMs > 120_000) {
      return json(400, { erro: "Resultado biometrico expirado. Realize uma nova verificacao." });
    }

    const esperada = await hmacHex(segredo, canonicalizar(envelope));
    if (!compararConstante(esperada.toLowerCase(), envelope.assinatura.toLowerCase())) {
      return json(403, { erro: "Assinatura do motor biometrico nao confere." });
    }

    const admin = createClient(supabaseUrl, serviceRole, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: perfil } = await admin
      .from("profiles")
      .select("id, perfil, ativo")
      .eq("id", usuarioId)
      .maybeSingle();
    if (!perfil || !perfil.ativo || perfil.perfil !== "ALMOXARIFE") {
      return json(403, { erro: "Apenas almoxarifes ativos podem executar a verificacao na retirada." });
    }

    const { data: retirada } = await admin
      .from("retiradas")
      .select("id, obra_id, colaborador_id, status, colaboradores!inner(re)")
      .eq("id", retiradaId)
      .maybeSingle();
    if (!retirada || retirada.status !== "AGUARDANDO_ACEITE") {
      return json(404, { erro: "Retirada indisponivel para verificacao." });
    }

    const { data: vinculoObra } = await admin
      .from("usuarios_obras")
      .select("id")
      .eq("usuario_id", usuarioId)
      .eq("obra_id", retirada.obra_id)
      .maybeSingle();
    if (!vinculoObra) return json(403, { erro: "Usuario sem acesso a obra desta retirada." });

    const colaborador = Array.isArray(retirada.colaboradores) ? retirada.colaboradores[0] : retirada.colaboradores;
    if (!colaborador || colaborador.re !== envelope.re) {
      return json(409, { erro: "O RE verificado nao corresponde ao colaborador da retirada." });
    }

    const { data: config } = await admin.from("biometria_config").select("*").eq("id", 1).maybeSingle();
    if (!config || config.modo !== "PROVEDOR_REAL" || config.provedor !== "MCM_LOCAL_PILOTO") {
      return json(409, { erro: "O piloto biometrico local integrado nao esta ativo." });
    }
    if (config.exigir_para_aceite || config.exigir_prova_vida) {
      return json(409, { erro: "Configuracao insegura para o piloto local. Reative o modo local integrado pelo painel de biometria." });
    }

    const { data: cadastro } = await admin
      .from("biometria_cadastros")
      .select("id, status")
      .eq("colaborador_id", retirada.colaborador_id)
      .in("status", ["PARTICIPANTE_PILOTO", "ATIVO"])
      .maybeSingle();
    if (!cadastro) return json(409, { erro: "Colaborador nao habilitado no piloto biometrico." });

    const { data: repetida } = await admin
      .from("biometria_verificacoes")
      .select("id")
      .eq("provedor", "MCM_LOCAL_PILOTO")
      .eq("provider_transaction_id", envelope.provider_transaction_id)
      .maybeSingle();
    if (repetida) return json(409, { erro: "Esta transacao biometrica ja foi registrada." });

    const mapa = {
      COMPATIVEL_NO_PILOTO: { resultado: "APROVADA", match: "APROVADO", prova: "INDETERMINADA" },
      NAO_COMPATIVEL: { resultado: "REPROVADA", match: "REPROVADO", prova: "INDETERMINADA" },
      APRESENTACAO_SUSPEITA: { resultado: "REPROVADA", match: "INDETERMINADO", prova: "REPROVADA" },
      INCONCLUSIVO: { resultado: "ERRO", match: "INDETERMINADO", prova: "INDETERMINADA" },
    } as const;
    const classificado = mapa[envelope.resultado_local];
    if (!classificado) return json(400, { erro: "Resultado local desconhecido." });

    const validoAte = new Date(capturaMs + Number(config.validade_verificacao_segundos) * 1000).toISOString();
    const verificacaoId = crypto.randomUUID();
    const { error: insertError } = await admin.from("biometria_verificacoes").insert({
      id: verificacaoId,
      retirada_id: retirada.id,
      colaborador_id: retirada.colaborador_id,
      cadastro_id: cadastro.id,
      usuario_id: usuarioId,
      provedor: "MCM_LOCAL_PILOTO",
      modo: "REAL",
      provider_transaction_id: envelope.provider_transaction_id,
      resultado: classificado.resultado,
      prova_vida_resultado: classificado.prova,
      match_resultado: classificado.match,
      score: envelope.similaridade,
      threshold: envelope.threshold,
      capturado_em: envelope.capturado_em,
      valido_ate: validoAte,
      metadados: {
        servico_versao: envelope.servico_versao,
        resultado_local: envelope.resultado_local,
        motivo_local: envelope.motivo_local ?? null,
        antifraude_score_1: envelope.antifraude_score_1,
        antifraude_score_2: envelope.antifraude_score_2,
        antifraude_experimental: true,
        imagem_armazenada: false,
        referencia_persistida: false,
        resultado_assinado_hmac: true,
        aviso: "PILOTO_LOCAL_NAO_CERTIFICA_PROVA_DE_VIDA",
      },
    });
    if (insertError) throw insertError;

    await admin.from("eventos_aceite").insert({
      retirada_id: retirada.id,
      tipo_evento: "BIOMETRIA_LOCAL_PILOTO_REGISTRADA",
      usuario_id: usuarioId,
      data_hora: new Date().toISOString(),
      dados_adicionais: {
        verificacao_id: verificacaoId,
        resultado: classificado.resultado,
        match: classificado.match,
        prova_vida: classificado.prova,
        provider_transaction_id: envelope.provider_transaction_id,
        imagem_armazenada: false,
      },
    });

    return json(200, {
      verificacao_id: verificacaoId,
      resultado: classificado.resultado,
      match_resultado: classificado.match,
      prova_vida_resultado: classificado.prova,
      valido_ate: validoAte,
    });
  } catch (error) {
    console.error(error);
    return json(500, { erro: error instanceof Error ? error.message : "Falha ao registrar biometria." });
  }
});
