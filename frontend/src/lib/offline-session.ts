import type { Sessao } from "@/hooks/use-sessao";

const KEY = "mcm-offline-session-v1";
const JANELA_OFFLINE_MS = 24 * 60 * 60 * 1000;

type SessaoOffline = {
  sessao: Sessao;
  verificadaEm: string;
  validaAte: string;
};

export function salvarSessaoOffline(sessao: Sessao) {
  if (typeof localStorage === "undefined" || !["ALMOXARIFE", "TST"].includes(sessao.perfil) || !sessao.ativo) return;
  const agora = Date.now();
  const registro: SessaoOffline = {
    sessao,
    verificadaEm: new Date(agora).toISOString(),
    validaAte: new Date(agora + JANELA_OFFLINE_MS).toISOString(),
  };
  localStorage.setItem(KEY, JSON.stringify(registro));
}

export function carregarSessaoOffline(): Sessao | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const bruto = localStorage.getItem(KEY);
    if (!bruto) return null;
    const registro = JSON.parse(bruto) as SessaoOffline;
    if (!registro?.sessao || new Date(registro.validaAte).getTime() <= Date.now()) {
      localStorage.removeItem(KEY);
      return null;
    }
    return registro.sessao;
  } catch {
    localStorage.removeItem(KEY);
    return null;
  }
}

export function limparSessaoOffline() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(KEY);
}
