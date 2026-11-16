import { supabase } from "@/integrations/supabase/client";

const BIOMETRIA_LOCAL_URL = (import.meta.env["VITE_BIOMETRIA_LOCAL_URL"] || "http://127.0.0.1:8765").replace(/\/$/, "");

export type StatusServicoBiometrico = {
  ok: boolean;
  servico_versao: string;
  referencias_em_memoria: number;
  imagem_armazenada: false;
  referencia_persistida: false;
  assinatura_hmac: boolean;
  segredo_fingerprint: string;
};

export type ResultadoCadastroLocal = {
  ok: boolean;
  cadastrado: boolean;
  estado: string;
  motivo: string;
  antifraude_score_1: number;
  antifraude_score_2: number;
};

export type EnvelopeBiometriaLocal = {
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

async function chamarLocal<T>(caminho: string, init?: RequestInit): Promise<T> {
  let resposta: Response;
  try {
    const opcoes = {
      cache: "no-store",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      targetAddressSpace: "loopback",
    } as RequestInit & { targetAddressSpace?: "loopback" };
    resposta = await fetch(`${BIOMETRIA_LOCAL_URL}${caminho}`, opcoes);
  } catch {
    throw new Error("O serviço biométrico local não está acessível. Inicie o INICIAR_INTEGRACAO.cmd nesta estação.");
  }

  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(corpo?.erro || `Serviço biométrico respondeu HTTP ${resposta.status}.`);
  return corpo as T;
}

export function obterStatusBiometriaLocal() {
  return chamarLocal<StatusServicoBiometrico>("/v1/status");
}

export async function consultarReferenciaLocal(re: string) {
  const resultado = await chamarLocal<{ re: string; cadastrado: boolean }>(`/v1/cadastros/${encodeURIComponent(re)}`);
  return resultado.cadastrado;
}

export function cadastrarReferenciaLocal(re: string, imagemBase64: string) {
  return chamarLocal<ResultadoCadastroLocal>("/v1/cadastrar", {
    method: "POST",
    body: JSON.stringify({ re, imagem_base64: imagemBase64, confirmado_presencialmente: true }),
  });
}

export function verificarBiometriaLocal(re: string, imagemBase64: string) {
  return chamarLocal<EnvelopeBiometriaLocal>("/v1/verificar", {
    method: "POST",
    body: JSON.stringify({ re, imagem_base64: imagemBase64 }),
  });
}

export async function registrarResultadoLocalNoBackend(retiradaId: string, envelope: EnvelopeBiometriaLocal) {
  const { data, error } = await supabase.functions.invoke("biometria-real", {
    body: { retirada_id: retiradaId, envelope },
  });
  if (error) throw error;
  if (data?.erro) throw new Error(data.erro);
  return data as {
    verificacao_id: string;
    resultado: "APROVADA" | "REPROVADA" | "ERRO";
    match_resultado: string;
    prova_vida_resultado: string;
    valido_ate: string;
  };
}

export async function capturarFrameVideo(video: HTMLVideoElement): Promise<string> {
  if (!video.videoWidth || !video.videoHeight) throw new Error("A câmera ainda não entregou uma imagem válida.");
  const max = 900;
  const escala = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
  const largura = Math.max(1, Math.round(video.videoWidth * escala));
  const altura = Math.max(1, Math.round(video.videoHeight * escala));
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  const contexto = canvas.getContext("2d", { alpha: false });
  if (!contexto) throw new Error("Não foi possível preparar a captura da câmera.");
  contexto.drawImage(video, 0, 0, largura, altura);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  const base64 = dataUrl.split(",", 2)[1];
  canvas.width = 1;
  canvas.height = 1;
  if (!base64) throw new Error("Não foi possível converter a captura da câmera.");
  return base64;
}
