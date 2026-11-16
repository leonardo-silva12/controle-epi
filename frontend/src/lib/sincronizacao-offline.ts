import { supabase } from "@/integrations/supabase/client";
import {
  atualizarFilaOffline,
  listarFilaOffline,
  removerFilaOffline,
  removerPreparacaoOffline,
  type AceiteOfflineFila,
} from "@/lib/offline-aceites";

export type ResultadoSincronizacaoOffline = {
  sincronizados: number;
  conflitos: number;
  erros: number;
};

function erroEhDuplicidadeStorage(erro: { message?: string } | null) {
  if (!erro) return false;
  const mensagem = (erro.message ?? "").toLowerCase();
  return mensagem.includes("already exists") || mensagem.includes("duplicate") || mensagem.includes("resource already exists");
}

export function erroEhRede(erro: unknown) {
  if (!erro) return false;
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  const normalizada = mensagem.toLowerCase();
  return (
    normalizada.includes("failed to fetch") ||
    normalizada.includes("network") ||
    normalizada.includes("fetch") ||
    normalizada.includes("connection") ||
    normalizada.includes("conexão") ||
    normalizada.includes("timeout")
  );
}

async function sincronizarItem(item: AceiteOfflineFila) {
  const nomeArquivo = `offline-${item.id}.png`;
  const caminho = `retiradas/${item.retiradaId}/${nomeArquivo}`;

  await atualizarFilaOffline(item.id, {
    status: "PENDENTE",
    tentativas: item.tentativas + 1,
    ultimoErro: null,
  });

  const { error: erroUpload } = await supabase.storage
    .from("aceites")
    .upload(caminho, item.assinaturaBlob, { contentType: "image/png", upsert: false });

  if (erroUpload && !erroEhDuplicidadeStorage(erroUpload)) throw erroUpload;

  const { data, error } = await supabase.rpc("registrar_aceite_epi_offline", {
    _preparacao_id: item.preparacaoId,
    _client_operation_id: item.id,
    _assinatura_arquivo: caminho,
    _assinatura_hash: item.assinaturaHash,
    _assinado_em_dispositivo: item.capturadoEm,
    _user_agent: item.userAgent,
    _metadados: item.metadados,
  });

  if (error) throw error;
  const resultado = data?.[0];
  if (!resultado) throw new Error("O servidor não retornou o resultado da sincronização.");

  if (resultado.sincronizacao_status === "SINCRONIZADO" || resultado.sincronizacao_status === "JA_SINCRONIZADO") {
    await removerFilaOffline(item.id);
    await removerPreparacaoOffline(item.preparacaoId);
    return { tipo: "SINCRONIZADO" as const, protocolo: resultado.protocolo };
  }

  if (
    resultado.sincronizacao_status === "CONFLITO" ||
    resultado.sincronizacao_status === "CONFLITO_SNAPSHOT" ||
    resultado.sincronizacao_status === "PREPARACAO_INVALIDA" ||
    resultado.sincronizacao_status === "PREPARACAO_EXPIRADA"
  ) {
    await supabase.storage.from("aceites").remove([caminho]);
    await atualizarFilaOffline(item.id, {
      status: "CONFLITO",
      ultimoErro: resultado.mensagem,
    });
    return { tipo: "CONFLITO" as const, mensagem: resultado.mensagem };
  }

  throw new Error(resultado.mensagem || "A sincronização não pôde ser concluída.");
}

export async function sincronizarFilaOffline(userId: string): Promise<ResultadoSincronizacaoOffline> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { sincronizados: 0, conflitos: 0, erros: 0 };
  }

  const fila = await listarFilaOffline(userId);
  const resumo: ResultadoSincronizacaoOffline = { sincronizados: 0, conflitos: 0, erros: 0 };

  for (const item of fila) {
    if (item.status === "CONFLITO") {
      resumo.conflitos += 1;
      continue;
    }

    try {
      const resultado = await sincronizarItem(item);
      if (resultado.tipo === "SINCRONIZADO") resumo.sincronizados += 1;
      else resumo.conflitos += 1;
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "Falha ao sincronizar o aceite offline.";
      await atualizarFilaOffline(item.id, {
        status: erroEhRede(erro) ? "PENDENTE" : "ERRO",
        ultimoErro: mensagem,
      });
      resumo.erros += 1;
      if (erroEhRede(erro)) break;
    }
  }

  return resumo;
}
