import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

const DB_NAME = "mcm-solicitacoes-offline";
const DB_VERSION = 1;
const STORE_FILA = "fila";
const STORE_CATALOGO = "catalogo";
export const SOLICITACOES_OFFLINE_EVENT = "mcm-solicitacoes-offline-changed";

export type ColaboradorSolicitacaoCache = {
  id: string;
  re: string;
  nome: string;
  funcao: string | null;
  obra_id: string | null;
  obra_nome: string | null;
};

export type EpiSolicitacaoCache = {
  codigo_item: string;
  descricao_item: string;
  ca?: string | null;
};

export type CatalogoSolicitacoesOffline = {
  userId: string;
  salvoEm: string;
  colaboradores: ColaboradorSolicitacaoCache[];
  epis: EpiSolicitacaoCache[];
};

export type ItemSolicitacaoOffline = {
  codigo_item: string;
  descricao_item: string;
  ca?: string | null;
  quantidade: number;
  motivo: string;
  observacao?: string | null;
};

export type SolicitacaoOfflineFila = {
  id: string;
  userId: string;
  colaborador_id: string;
  colaborador_nome: string;
  colaborador_re: string;
  obra_nome: string | null;
  itens: ItemSolicitacaoOffline[];
  observacao: string | null;
  criadoEm: string;
  status: "PENDENTE" | "ERRO";
  tentativas: number;
  ultimoErro: string | null;
};

function emitirMudanca() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(SOLICITACOES_OFFLINE_EVENT));
}

function abrirDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Armazenamento offline indisponível neste navegador."));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error ?? new Error("Não foi possível abrir o armazenamento offline."));
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_FILA)) {
        const store = db.createObjectStore(STORE_FILA, { keyPath: "id" });
        store.createIndex("userId", "userId", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_CATALOGO)) {
        db.createObjectStore(STORE_CATALOGO, { keyPath: "userId" });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });
}

async function executar<T>(storeName: string, mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const request = fn(tx.objectStore(storeName));
    request.onerror = () => reject(request.error ?? new Error("Falha no armazenamento offline."));
    request.onsuccess = () => resolve(request.result);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Falha no armazenamento offline."));
    };
  });
}

async function listarPorUsuario<T>(storeName: string, userId: string): Promise<T[]> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const index = store.index("userId");
    const request = index.getAll(IDBKeyRange.only(userId));
    request.onerror = () => reject(request.error ?? new Error("Falha ao ler o armazenamento offline."));
    request.onsuccess = () => resolve(request.result as T[]);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Falha ao ler o armazenamento offline."));
    };
  });
}

export async function salvarCatalogoSolicitacoesOffline(catalogo: CatalogoSolicitacoesOffline) {
  await executar(STORE_CATALOGO, "readwrite", (store) => store.put(catalogo));
}

export async function carregarCatalogoSolicitacoesOffline(userId: string) {
  return (await executar<CatalogoSolicitacoesOffline | undefined>(STORE_CATALOGO, "readonly", (store) => store.get(userId))) ?? null;
}

export async function enfileirarSolicitacaoOffline(entrada: Omit<SolicitacaoOfflineFila, "status" | "tentativas" | "ultimoErro">) {
  const registro: SolicitacaoOfflineFila = { ...entrada, status: "PENDENTE", tentativas: 0, ultimoErro: null };
  await executar(STORE_FILA, "readwrite", (store) => store.put(registro));
  emitirMudanca();
  return registro;
}

export async function listarSolicitacoesOffline(userId: string) {
  const itens = await listarPorUsuario<SolicitacaoOfflineFila>(STORE_FILA, userId);
  return itens.sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
}

async function atualizarSolicitacaoOffline(item: SolicitacaoOfflineFila) {
  await executar(STORE_FILA, "readwrite", (store) => store.put(item));
  emitirMudanca();
}

async function removerSolicitacaoOffline(id: string) {
  await executar(STORE_FILA, "readwrite", (store) => store.delete(id));
  emitirMudanca();
}

export async function sincronizarSolicitacoesOffline(userId: string) {
  if (!navigator.onLine) return { sincronizadas: 0, erros: 0 };
  const fila = await listarSolicitacoesOffline(userId);
  let sincronizadas = 0;
  let erros = 0;

  for (const item of fila) {
    try {
      const { error } = await supabase.rpc("criar_solicitacao_epi", {
        _colaborador_id: item.colaborador_id,
        _itens: item.itens.map((epi) => ({
          codigo_item: epi.codigo_item,
          descricao_item: epi.descricao_item,
          ca: epi.ca ?? null,
          quantidade: epi.quantidade,
          motivo: epi.motivo,
          observacao: epi.observacao ?? null,
        })) as unknown as Json,
        ...(item.observacao ? { _observacao: item.observacao } : {}),
        _client_token: item.id,
      });
      if (error) throw error;
      await removerSolicitacaoOffline(item.id);
      sincronizadas += 1;
    } catch (erro) {
      erros += 1;
      await atualizarSolicitacaoOffline({
        ...item,
        status: "ERRO",
        tentativas: item.tentativas + 1,
        ultimoErro: erro instanceof Error ? erro.message : "Falha ao sincronizar.",
      });
    }
  }

  emitirMudanca();
  return { sincronizadas, erros };
}
