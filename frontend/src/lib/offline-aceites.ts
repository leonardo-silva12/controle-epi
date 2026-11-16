import type { Json } from "@/integrations/supabase/types";
import type { ControlePeriodicidade } from "@/lib/periodicidade";

const DB_NAME = "mcm-aceites-offline";
const DB_VERSION = 1;
const STORE_PREPARACOES = "preparacoes";
const STORE_FILA = "fila";
export const OFFLINE_EVENT = "mcm-offline-state-changed";

export type SnapshotOffline = {
  retirada_id: string;
  sigob_id: string | null;
  origem: "SIMULADO" | "SIGOB" | "SOLICITACAO" | "CONTINGENCIA";
  solicitacao_id?: string | null;
  solicitacao_numero?: number | null;
  solicitacao_tipo?: "DIGITAL" | "CONTINGENCIA" | null;
  codigo_contingencia?: string | null;
  data_retirada: string;
  obra: { id: string; nome: string };
  colaborador: {
    id: string;
    re: string;
    nome: string;
    funcao: string | null;
    cc: string | null;
  };
  itens: Array<{
    id: string;
    codigo_item: string | null;
    descricao_item: string;
    ca?: string | null;
    quantidade: number;
    unidade: string | null;
    motivo_solicitacao?: string | null;
    observacao_solicitacao?: string | null;
    retirada_item_controle?: ControlePeriodicidade | null;
  }>;
  termo_versao: string;
  termo_texto: string;
};

export type PreparacaoOfflineLocal = {
  id: string;
  userId: string;
  retiradaId: string;
  snapshot: SnapshotOffline;
  snapshotHash: string;
  preparadoEm: string;
  validoAte: string;
  substituiAceiteId: string | null;
  salvoEm: string;
};

export type StatusFilaOffline = "PENDENTE" | "ERRO" | "CONFLITO";

export type AceiteOfflineFila = {
  id: string;
  userId: string;
  preparacaoId: string;
  retiradaId: string;
  assinaturaBlob: Blob;
  assinaturaHash: string;
  capturadoEm: string;
  userAgent: string;
  metadados: Json;
  status: StatusFilaOffline;
  tentativas: number;
  ultimoErro: string | null;
  criadoEm: string;
  atualizadoEm: string;
};

export type ResultadoPreparacaoRpc = {
  preparacao_id: string;
  retirada_id: string;
  snapshot: Json;
  snapshot_hash: string;
  preparado_em: string;
  valido_ate: string;
  substitui_aceite_id: string | null;
};

function emitirMudanca() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(OFFLINE_EVENT));
}

function abrirDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Armazenamento offline indisponível neste navegador."));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error ?? new Error("Não foi possível abrir o banco offline."));
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PREPARACOES)) {
        const store = db.createObjectStore(STORE_PREPARACOES, { keyPath: "id" });
        store.createIndex("userId", "userId", { unique: false });
        store.createIndex("retiradaId", "retiradaId", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_FILA)) {
        const store = db.createObjectStore(STORE_FILA, { keyPath: "id" });
        store.createIndex("userId", "userId", { unique: false });
        store.createIndex("retiradaId", "retiradaId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
  });
}

async function executarStore<T>(
  storeName: string,
  mode: IDBTransactionMode,
  executar: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const request = executar(store);
    request.onerror = () => reject(request.error ?? new Error("Falha no armazenamento offline."));
    request.onsuccess = () => resolve(request.result);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Falha na transação offline."));
    };
  });
}

async function listarPorUsuario<T>(storeName: string, userId: string): Promise<T[]> {
  const db = await abrirDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const index = tx.objectStore(storeName).index("userId");
    const request = index.getAll(IDBKeyRange.only(userId));
    request.onerror = () => reject(request.error ?? new Error("Falha ao ler dados offline."));
    request.onsuccess = () => resolve(request.result as T[]);
    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("Falha ao ler dados offline."));
    };
  });
}

export async function salvarPreparacaoOffline(userId: string, resultado: ResultadoPreparacaoRpc) {
  const snapshot = resultado.snapshot as unknown as SnapshotOffline;
  const registro: PreparacaoOfflineLocal = {
    id: resultado.preparacao_id,
    userId,
    retiradaId: resultado.retirada_id,
    snapshot,
    snapshotHash: resultado.snapshot_hash,
    preparadoEm: resultado.preparado_em,
    validoAte: resultado.valido_ate,
    substituiAceiteId: resultado.substitui_aceite_id,
    salvoEm: new Date().toISOString(),
  };

  await executarStore(STORE_PREPARACOES, "readwrite", (store) => store.put(registro));

  // Mantém somente a preparação mais recente desta retirada para o mesmo usuário.
  const todas = await listarPreparacoesOffline(userId, { incluirExpiradas: true });
  const antigas = todas.filter((item) => item.retiradaId === registro.retiradaId && item.id !== registro.id);
  for (const antiga of antigas) {
    const fila = await obterFilaPorRetirada(userId, antiga.retiradaId);
    if (!fila) await executarStore(STORE_PREPARACOES, "readwrite", (store) => store.delete(antiga.id));
  }

  emitirMudanca();
  return registro;
}

export async function listarPreparacoesOffline(
  userId: string,
  opcoes: { incluirExpiradas?: boolean } = {},
): Promise<PreparacaoOfflineLocal[]> {
  const itens = await listarPorUsuario<PreparacaoOfflineLocal>(STORE_PREPARACOES, userId);
  const agora = Date.now();
  return itens
    .filter((item) => opcoes.incluirExpiradas || new Date(item.validoAte).getTime() > agora)
    .sort((a, b) => b.preparadoEm.localeCompare(a.preparadoEm));
}

export async function obterPreparacaoPorRetirada(
  userId: string,
  retiradaId: string,
  opcoes: { incluirExpiradas?: boolean } = {},
) {
  const itens = await listarPreparacoesOffline(userId, opcoes);
  return itens.find((item) => item.retiradaId === retiradaId) ?? null;
}

export async function removerPreparacaoOffline(preparacaoId: string) {
  await executarStore(STORE_PREPARACOES, "readwrite", (store) => store.delete(preparacaoId));
  emitirMudanca();
}

export async function enfileirarAceiteOffline(
  entrada: Omit<AceiteOfflineFila, "status" | "tentativas" | "ultimoErro" | "criadoEm" | "atualizadoEm">,
) {
  const existente = await obterFilaPorRetirada(entrada.userId, entrada.retiradaId);
  if (existente) throw new Error("Esta retirada já possui um aceite aguardando sincronização neste dispositivo.");

  const agora = new Date().toISOString();
  const registro: AceiteOfflineFila = {
    ...entrada,
    status: "PENDENTE",
    tentativas: 0,
    ultimoErro: null,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  await executarStore(STORE_FILA, "readwrite", (store) => store.add(registro));
  emitirMudanca();
  return registro;
}

export async function listarFilaOffline(userId: string): Promise<AceiteOfflineFila[]> {
  const itens = await listarPorUsuario<AceiteOfflineFila>(STORE_FILA, userId);
  return itens.sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
}

export async function obterFilaPorRetirada(userId: string, retiradaId: string) {
  const itens = await listarFilaOffline(userId);
  return itens.find((item) => item.retiradaId === retiradaId) ?? null;
}

export async function atualizarFilaOffline(
  id: string,
  alteracoes: Partial<Pick<AceiteOfflineFila, "status" | "tentativas" | "ultimoErro">>,
) {
  const atual = await executarStore<AceiteOfflineFila | undefined>(STORE_FILA, "readonly", (store) => store.get(id));
  if (!atual) return null;
  const novo: AceiteOfflineFila = {
    ...atual,
    ...alteracoes,
    atualizadoEm: new Date().toISOString(),
  };
  await executarStore(STORE_FILA, "readwrite", (store) => store.put(novo));
  emitirMudanca();
  return novo;
}

export async function removerFilaOffline(id: string) {
  await executarStore(STORE_FILA, "readwrite", (store) => store.delete(id));
  emitirMudanca();
}

export async function limparDadosOfflineUsuario(userId: string) {
  const preparacoes = await listarPorUsuario<PreparacaoOfflineLocal>(STORE_PREPARACOES, userId);
  const fila = await listarPorUsuario<AceiteOfflineFila>(STORE_FILA, userId);
  if (fila.length > 0) throw new Error("Existem aceites offline aguardando sincronização. Sincronize antes de limpar os dados locais.");
  for (const item of preparacoes) {
    await executarStore(STORE_PREPARACOES, "readwrite", (store) => store.delete(item.id));
  }
  emitirMudanca();
}

export function preparacaoParaRetirada(preparacao: PreparacaoOfflineLocal) {
  const snapshot = preparacao.snapshot;
  return {
    id: preparacao.retiradaId,
    sigob_id: snapshot.sigob_id,
    solicitacao_id: snapshot.solicitacao_id ?? null,
    solicitacao_numero: snapshot.solicitacao_numero ?? null,
    solicitacao_tipo: snapshot.solicitacao_tipo ?? null,
    codigo_contingencia: snapshot.codigo_contingencia ?? null,
    origem: snapshot.origem,
    data_retirada: snapshot.data_retirada,
    status: "AGUARDANDO_ACEITE" as const,
    substitui_aceite_id: preparacao.substituiAceiteId,
    obras: snapshot.obra,
    colaboradores: snapshot.colaborador,
    retirada_itens: snapshot.itens.map((item) => ({
      ...item,
      created_at: preparacao.preparadoEm,
    })),
    aceites_epi: [] as never[],
    __offline: true as const,
    __preparacao_id: preparacao.id,
    __snapshot_hash: preparacao.snapshotHash,
    __valido_ate: preparacao.validoAte,
  };
}
