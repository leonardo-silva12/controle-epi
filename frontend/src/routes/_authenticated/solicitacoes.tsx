import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, ClipboardList, FilePenLine, FileUp, HardDriveDownload, PackageCheck, PackageX, Pencil, Plus, RefreshCw, RotateCcw, Search, Trash2, WifiOff } from "lucide-react";
import { toast } from "sonner";

import { ConnectivityNotice, LocalPreparationNotice, PendingQueueNotice } from "@/components/offline-feedback";
import { OperationalListContext } from "@/components/operational-list";
import { QueryState } from "@/components/query-state";
import { useUiMutation } from "@/hooks/use-ui-mutation";
import { OperationFeedback } from "@/components/operation-feedback";
import { createUiSingleFlight } from "@/lib/ui-single-flight";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import {
  carregarCatalogoSolicitacoesOffline,
  enfileirarSolicitacaoOffline,
  listarSolicitacoesOffline,
  salvarCatalogoSolicitacoesOffline,
  sincronizarSolicitacoesOffline,
  SOLICITACOES_OFFLINE_EVENT,
  type ColaboradorSolicitacaoCache,
  type EpiSolicitacaoCache,
  type SolicitacaoOfflineFila,
} from "@/lib/offline-solicitacoes";
import {
  listarFilaOffline,
  listarPreparacoesOffline,
  OFFLINE_EVENT,
  salvarPreparacaoOffline,
  type PreparacaoOfflineLocal,
  type ResultadoPreparacaoRpc,
  type StatusFilaOffline,
} from "@/lib/offline-aceites";
import {
  classePeriodicidade,
  rotuloPeriodicidade,
  type StatusPeriodicidade,
} from "@/lib/periodicidade";

export const Route = createFileRoute("/_authenticated/solicitacoes")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Solicitações · Central de EPIs MCM" },
      { property: "og:description", content: "Solicitações de EPI do TST para o almoxarifado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Solicitações · Central de EPIs MCM" },
      { name: "description", content: "Solicitações de EPI do TST para o almoxarifado." },
    ],
  }),
  component: Solicitacoes,
});

type SolicitacaoItem = {
  id: string;
  codigo_item: string;
  descricao_item: string;
  ca: string | null;
  quantidade: number;
  unidade: string;
  motivo: string;
  observacao: string | null;
  indisponivel_estoque: boolean;
  estoque_observacao: string | null;
  prazo_status: StatusPeriodicidade;
  periodicidade_dias: number | null;
  retirada_anterior_em: string | null;
  retirada_permitida_em: string | null;
  dias_antecipacao: number | null;
};

type Solicitacao = {
  id: string;
  numero: number;
  tipo: "DIGITAL" | "CONTINGENCIA";
  status: "PENDENTE" | "AGUARDANDO_ESTOQUE" | "DEVOLVIDA_TST" | "EM_ATENDIMENTO" | "CONCLUIDA" | "CANCELADA";
  devolucao_motivo: string | null;
  devolucao_observacao: string | null;
  devolvido_em: string | null;
  devolvido_por: string | null;
  observacao: string | null;
  estoque_observacao: string | null;
  data_contingencia: string | null;
  criado_por: string | null;
  retirada_id: string | null;
  criado_em: string;
  atendido_em: string | null;
  colaboradores: { id: string; re: string; nome: string; funcao: string | null } | null;
  obras: { id: string; nome: string } | null;
  solicitacao_epi_itens: SolicitacaoItem[];
};

type ItemForm = {
  codigo_item: string;
  descricao_item: string;
  ca: string | null;
  quantidade: number;
  motivo: string;
  observacao: string;
};

type Avaliacao = {
  prazo_status: StatusPeriodicidade;
  severidade_aplicada: number | null;
  periodicidade_dias: number | null;
  retirada_anterior_em: string | null;
  retirada_permitida_em: string | null;
  dias_antecipacao: number | null;
};

type ValeDescontoStatusResumo = {
  vale_id: string;
  numero: number;
  status: string;
  requer_ciencia: boolean;
  ciencia_colaborador_em: string | null;
  decisao: string | null;
  decisao_em: string | null;
};

function rotuloValeDesconto(status: string) {
  const rotulos: Record<string, string> = {
    AGUARDANDO_ENTREGA: "Aguardando entrega",
    AGUARDANDO_CIENCIA: "Aguardando ciência do colaborador",
    AGUARDANDO_VALOR: "Aguardando valor do SIGOB",
    AGUARDANDO_DECISAO: "Aguardando decisão do Gestor",
    ABONADO: "Abonado",
    NAO_ABONADO: "Não abonado",
  };
  return rotulos[status] ?? status;
}

const MOTIVOS_DEVOLUCAO = [
  ["SOLICITACAO_DUPLICADA", "Solicitação duplicada"],
  ["EPI_DIVERGENTE", "EPI divergente"],
  ["QUANTIDADE_INCORRETA", "Quantidade incorreta"],
  ["COLABORADOR_NAO_COMPARECEU", "Colaborador não compareceu"],
  ["SOLICITACAO_INDEVIDA", "Solicitação indevida"],
  ["OUTRO", "Outro"],
] as const;

function rotuloMotivoDevolucao(motivo: string | null) {
  if (!motivo) return "Motivo não informado";
  return MOTIVOS_DEVOLUCAO.find(([codigo]) => codigo === motivo)?.[1] ?? motivo;
}

const MOTIVOS = [
  ["PRIMEIRA_ENTREGA", "Primeira entrega"],
  ["DESGASTE_NATURAL", "Desgaste natural"],
  ["DANIFICADO", "Danificado"],
  ["PERDA", "Perda"],
  ["CONTAMINACAO", "Contaminação"],
  ["TROCA_FUNCAO_ATIVIDADE", "Troca de função/atividade"],
  ["OUTRO", "Outro"],
] as const;

function rotuloMotivoSolicitacao(motivo: string) {
  return MOTIVOS.find(([codigo]) => codigo === motivo)?.[1] ?? motivo;
}

function rotuloStatus(status: Solicitacao["status"]) {
  switch (status) {
    case "PENDENTE": return "Pendente de atendimento";
    case "AGUARDANDO_ESTOQUE": return "Aguardando estoque";
    case "DEVOLVIDA_TST": return "Devolvida para correção";
    case "EM_ATENDIMENTO": return "Em atendimento";
    case "CONCLUIDA": return "Solicitação concluída";
    case "CANCELADA": return "Solicitação cancelada";
  }
}

function classeStatus(status: Solicitacao["status"]) {
  switch (status) {
    case "PENDENTE": return "bg-warning/15 text-warning-foreground";
    case "AGUARDANDO_ESTOQUE": return "bg-warning/15 text-warning-foreground";
    case "DEVOLVIDA_TST": return "bg-accent text-primary";
    case "EM_ATENDIMENTO": return "bg-primary/10 text-primary";
    case "CONCLUIDA": return "bg-success/10 text-success";
    case "CANCELADA": return "bg-muted text-muted-foreground";
  }
}

function StatusSolicitacao({ status }: { status: Solicitacao["status"] }) {
  const Icon = status === "AGUARDANDO_ESTOQUE" ? PackageX : status === "DEVOLVIDA_TST" ? RotateCcw : status === "EM_ATENDIMENTO" ? PackageCheck : status === "CONCLUIDA" ? CheckCircle2 : status === "CANCELADA" ? Trash2 : ClipboardList;
  return <span className={`inline-flex max-w-full items-start gap-1.5 rounded-full px-2 py-1 text-xs font-medium ${classeStatus(status)}`}><Icon aria-hidden="true" className="mt-0.5 size-3 shrink-0" /><span>{rotuloStatus(status)}</span></span>;
}

function ContextoSolicitacao({ solicitacao }: { solicitacao: Solicitacao }) {
  const indisponiveis = solicitacao.solicitacao_epi_itens.filter((item) => item.indisponivel_estoque);
  const devolvida = solicitacao.status === "DEVOLVIDA_TST";
  const mensagem = devolvida
    ? "Esta solicitação foi devolvida para correção. Consulte o motivo informado antes de reenviar."
    : solicitacao.status === "AGUARDANDO_ESTOQUE"
      ? "Esta solicitação está aguardando disponibilidade de material e permanece em acompanhamento. A falta de estoque não cancela o pedido."
      : solicitacao.status === "EM_ATENDIMENTO"
        ? "Atendimento em andamento. O início do atendimento não confirma o recebimento dos EPIs."
        : solicitacao.status === "CONCLUIDA"
          ? "Solicitação concluída. Este status, por si só, não comprova recebimento biométrico; consulte a retirada vinculada, quando disponível."
          : solicitacao.status === "CANCELADA"
            ? "Esta solicitação foi cancelada e está encerrada."
            : "Esta solicitação aguarda atendimento pelo almoxarifado.";
  return <div className="min-w-0 space-y-1 text-xs text-muted-foreground" role="status">
    <p className="break-words">{mensagem}</p>
    {devolvida && <>
      <p className="font-medium text-foreground">Motivo da devolução: {rotuloMotivoDevolucao(solicitacao.devolucao_motivo)}</p>
      {solicitacao.devolucao_observacao && <p className="whitespace-pre-wrap break-words">{solicitacao.devolucao_observacao}</p>}
      {solicitacao.devolvido_em && Number.isFinite(Date.parse(solicitacao.devolvido_em)) && <p>Devolvida em {new Date(solicitacao.devolvido_em).toLocaleString("pt-BR")}</p>}
    </>}
    {solicitacao.status === "AGUARDANDO_ESTOQUE" && <>
      {indisponiveis.length > 0 ? <ul className="space-y-1">{indisponiveis.map((item) => <li key={item.id} className="break-words"><span className="font-medium text-foreground">Material pendente: {item.descricao_item}</span>{item.estoque_observacao && <span className="block whitespace-pre-wrap">{item.estoque_observacao}</span>}</li>)}</ul> : <p>Os materiais pendentes não foram identificados nos dados desta solicitação.</p>}
      {solicitacao.estoque_observacao && <p className="whitespace-pre-wrap break-words">Observação do almoxarifado: {solicitacao.estoque_observacao}</p>}
    </>}
  </div>;
}

function resumoPrazo(itens: SolicitacaoItem[]): StatusPeriodicidade {
  if (!itens.length || itens.some((item) => item.prazo_status === "SEM_REGRA")) return "SEM_REGRA";
  if (itens.some((item) => item.prazo_status === "ANTECIPADA")) return "ANTECIPADA";
  if (itens.every((item) => item.prazo_status === "PRIMEIRA_RETIRADA")) return "PRIMEIRA_RETIRADA";
  return "DENTRO_PRAZO";
}

function dataLocalParaIso(valor: string) {
  if (!valor) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}

function dataHoraLocalAgora() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

const MIME_CONTINGENCIA = new Set(["application/pdf", "image/jpeg", "image/png"]);
const LIMITE_CONTINGENCIA_BYTES = 10 * 1024 * 1024;

function mimeContingencia(file: File) {
  if (MIME_CONTINGENCIA.has(file.type)) return file.type;
  const nome = file.name.toLowerCase();
  if (nome.endsWith(".pdf")) return "application/pdf";
  if (nome.endsWith(".png")) return "image/png";
  if (nome.endsWith(".jpg") || nome.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

function extensaoContingencia(mime: string) {
  if (mime === "application/pdf") return "pdf";
  if (mime === "image/png") return "png";
  return "jpg";
}

async function sha256Arquivo(file: File) {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function Solicitacoes() {
  const { data: sessao } = useSessao();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [filtro, setFiltro] = useState<"PENDENTES" | "HISTORICO">("PENDENTES");
  const [buscaLista, setBuscaLista] = useState("");
  const [dialogTipo, setDialogTipo] = useState<"DIGITAL" | "CONTINGENCIA" | null>(null);
  const [solicitacaoEditar, setSolicitacaoEditar] = useState<Solicitacao | null>(null);
  const [solicitacaoVisualizar, setSolicitacaoVisualizar] = useState<Solicitacao | null>(null);
  const [solicitacaoSemEstoque, setSolicitacaoSemEstoque] = useState<Solicitacao | null>(null);
  const [solicitacaoDevolver, setSolicitacaoDevolver] = useState<Solicitacao | null>(null);
  const [filaOffline, setFilaOffline] = useState<SolicitacaoOfflineFila[]>([]);
  const [sincronizando, setSincronizando] = useState(false);
  const [preparacoesAlmoxOffline, setPreparacoesAlmoxOffline] = useState<PreparacaoOfflineLocal[]>([]);
  const [preparacaoOfflineVisualizar, setPreparacaoOfflineVisualizar] = useState<PreparacaoOfflineLocal | null>(null);
  const [filaAceitesAlmox, setFilaAceitesAlmox] = useState<Map<string, StatusFilaOffline>>(new Map());
  const autoPreparacaoOfflineRef = useRef(false);

  const podeSolicitar = sessao?.perfil === "TST" || sessao?.perfil === "QSMS_ADMIN";
  const ehAlmoxarife = sessao?.perfil === "ALMOXARIFE";
  const podeRegistrarContingencia = ehAlmoxarife;

  const solicitacoesQuery = useQuery({
    queryKey: ["solicitacoes-epi"],
    enabled: Boolean(sessao && online),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("solicitacoes_epi")
        .select("id, numero, tipo, status, observacao, estoque_observacao, devolucao_motivo, devolucao_observacao, devolvido_em, devolvido_por, data_contingencia, criado_por, retirada_id, criado_em, atendido_em, colaboradores(id, re, nome, funcao), obras(id, nome), solicitacao_epi_itens(id, codigo_item, descricao_item, ca, quantidade, unidade, motivo, observacao, indisponivel_estoque, estoque_observacao, prazo_status, periodicidade_dias, retirada_anterior_em, retirada_permitida_em, dias_antecipacao)")
        .order("criado_em", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as unknown as Solicitacao[];
    },
  });

  const { data: solicitacoes } = solicitacoesQuery;

  const retiradasEmAtendimento = useMemo(() =>
    (solicitacoes ?? [])
      .filter((item) => item.status === "EM_ATENDIMENTO" && item.retirada_id)
      .map((item) => item.retirada_id as string),
  [solicitacoes]);

  const preparacoesValidasIds = useMemo(() =>
    new Set(preparacoesAlmoxOffline.map((item) => item.retiradaId)),
  [preparacoesAlmoxOffline]);

  const retiradasSemPreparoOffline = useMemo(() =>
    retiradasEmAtendimento.filter((retiradaId) => !preparacoesValidasIds.has(retiradaId)),
  [retiradasEmAtendimento, preparacoesValidasIds]);

  const { data: colaboradoresOnline } = useQuery({
    queryKey: ["solicitacoes-colaboradores"],
    enabled: Boolean(sessao && (podeSolicitar || podeRegistrarContingencia) && online),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("colaboradores")
        .select("id, re, nome, funcao, obra_id, obras(nome)")
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return (data ?? []).map((item) => ({
        id: item.id,
        re: item.re,
        nome: item.nome,
        funcao: item.funcao,
        obra_id: item.obra_id,
        obra_nome: Array.isArray(item.obras) ? item.obras[0]?.nome ?? null : item.obras?.nome ?? null,
      })) satisfies ColaboradorSolicitacaoCache[];
    },
  });

  const { data: episOnline } = useQuery({
    queryKey: ["solicitacoes-epis"],
    enabled: Boolean(sessao && (podeSolicitar || podeRegistrarContingencia) && online),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("listar_catalogo_epi_sigob");
      if (error) throw error;
      return (data ?? []) satisfies EpiSolicitacaoCache[];
    },
  });

  const [catalogoOffline, setCatalogoOffline] = useState<{ colaboradores: ColaboradorSolicitacaoCache[]; epis: EpiSolicitacaoCache[] }>({
    colaboradores: [],
    epis: [],
  });

  async function recarregarFilaOffline() {
    if (!sessao || sessao.perfil !== "TST") return;
    setFilaOffline(await listarSolicitacoesOffline(sessao.userId));
  }

  async function recarregarOfflineAlmox() {
    if (!sessao || sessao.perfil !== "ALMOXARIFE") return;
    const [preparacoes, filaAceites] = await Promise.all([
      listarPreparacoesOffline(sessao.userId),
      listarFilaOffline(sessao.userId),
    ]);
    setPreparacoesAlmoxOffline(preparacoes);
    setFilaAceitesAlmox(new Map(filaAceites.map((item) => [item.retiradaId, item.status])));
  }

  async function prepararRetiradaOffline(retiradaId: string) {
    if (!sessao || sessao.perfil !== "ALMOXARIFE") return false;
    const { data, error } = await supabase.rpc("preparar_retirada_offline", { _retirada_id: retiradaId });
    if (error || !data?.[0]) {
      if (error) throw error;
      throw new Error("Não foi possível preparar esta entrega para uso offline.");
    }
    await salvarPreparacaoOffline(sessao.userId, data[0] as ResultadoPreparacaoRpc);
    await recarregarOfflineAlmox();
    return true;
  }

  useEffect(() => {
    if (!sessao || sessao.perfil !== "TST") return;
    if (online && colaboradoresOnline && episOnline) {
      void salvarCatalogoSolicitacoesOffline({
        userId: sessao.userId,
        salvoEm: new Date().toISOString(),
        colaboradores: colaboradoresOnline,
        epis: episOnline,
      });
      setCatalogoOffline({ colaboradores: colaboradoresOnline, epis: episOnline });
    } else if (!online) {
      void carregarCatalogoSolicitacoesOffline(sessao.userId).then((catalogo) => {
        if (catalogo) setCatalogoOffline({ colaboradores: catalogo.colaboradores, epis: catalogo.epis });
      });
    }
  }, [sessao?.userId, sessao?.perfil, online, colaboradoresOnline, episOnline]);

  useEffect(() => {
    const ficouOnline = () => setOnline(true);
    const ficouOffline = () => setOnline(false);
    const mudouFila = () => void recarregarFilaOffline();
    window.addEventListener("online", ficouOnline);
    window.addEventListener("offline", ficouOffline);
    window.addEventListener(SOLICITACOES_OFFLINE_EVENT, mudouFila);
    void recarregarFilaOffline();
    return () => {
      window.removeEventListener("online", ficouOnline);
      window.removeEventListener("offline", ficouOffline);
      window.removeEventListener(SOLICITACOES_OFFLINE_EVENT, mudouFila);
    };
  }, [sessao?.userId, sessao?.perfil]);


  useEffect(() => {
    if (!sessao || sessao.perfil !== "ALMOXARIFE") return;
    const mudouOffline = () => void recarregarOfflineAlmox();
    window.addEventListener(OFFLINE_EVENT, mudouOffline);
    void recarregarOfflineAlmox();
    return () => window.removeEventListener(OFFLINE_EVENT, mudouOffline);
  }, [sessao?.userId, sessao?.perfil, online]);

  useEffect(() => {
    if (!sessao || sessao.perfil !== "ALMOXARIFE" || !online) return;
    if (autoPreparacaoOfflineRef.current || retiradasSemPreparoOffline.length === 0) return;

    autoPreparacaoOfflineRef.current = true;
    void (async () => {
      for (const retiradaId of retiradasSemPreparoOffline) {
        try {
          await prepararRetiradaOffline(retiradaId);
        } catch {
          // Se a preparação automática falhar, o status discreto mantém a opção manual de tentar novamente.
        }
      }
    })().finally(() => {
      autoPreparacaoOfflineRef.current = false;
    });
  }, [sessao?.userId, sessao?.perfil, online, retiradasSemPreparoOffline.join("|")]);

  async function sincronizarOffline(manual = false) {
    if (!sessao || sessao.perfil !== "TST" || !online || sincronizando) return;
    setSincronizando(true);
    try {
      const resultado = await sincronizarSolicitacoesOffline(sessao.userId);
      await recarregarFilaOffline();
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
      if (resultado.sincronizadas > 0) toast.success(`${resultado.sincronizadas} solicitação(ões) com envio confirmado pelo servidor; isso não confirma entrega de EPI.`);
      if (resultado.erros > 0) toast.error(`${resultado.erros} solicitação(ões) sem confirmação de envio. Verifique seu estado no sistema antes de tentar novamente.`);
      if (manual && resultado.sincronizadas === 0 && resultado.erros === 0) toast.info("Não há solicitações pendentes para sincronizar.");
    } finally {
      setSincronizando(false);
    }
  }

  useEffect(() => {
    if (sessao?.perfil === "TST" && online && filaOffline.length > 0) void sincronizarOffline(false);
  }, [online, sessao?.perfil, filaOffline.length]);

  const iniciarEntrega = useUiMutation({
    mutationFn: async (solicitacao: Solicitacao) => {
      if (solicitacao.retirada_id) return solicitacao.retirada_id;
      const { data, error } = await supabase.rpc("iniciar_entrega_solicitacao", { _solicitacao_id: solicitacao.id });
      if (error) throw error;
      if (!data) throw new Error("A retirada não foi criada.");
      return data as string;
    },
    onSuccess: async (retiradaId) => {
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
      if (sessao?.perfil === "ALMOXARIFE" && navigator.onLine) {
        try {
          await prepararRetiradaOffline(retiradaId);
        } catch {
          toast.info("A entrega foi aberta, mas não pôde ser preparada para uso offline neste momento.");
        }
      }
      navigate({ to: "/retiradas/$retiradaId", params: { retiradaId } });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const prepararOffline = useMutation({
    mutationFn: async () => {
      if (!sessao || sessao.perfil !== "ALMOXARIFE") return { preparados: 0, falhas: 0 };
      if (!navigator.onLine) throw new Error("Conecte o dispositivo à internet para atualizar os dados offline.");
      const ids = (solicitacoes ?? [])
        .filter((item) => item.status === "EM_ATENDIMENTO" && item.retirada_id)
        .map((item) => item.retirada_id as string);
      if (ids.length === 0) return { preparados: 0, falhas: 0 };

      let preparados = 0;
      let falhas = 0;
      for (const retiradaId of ids) {
        try {
          await prepararRetiradaOffline(retiradaId);
          preparados += 1;
        } catch {
          falhas += 1;
        }
      }
      return { preparados, falhas };
    },
    onSuccess: ({ preparados, falhas }) => {
      if (preparados > 0) toast.success(`${preparados} entrega(s) disponível(is) para consulta offline neste dispositivo.`);
      else toast.info("Não há entregas em atendimento para preparar.");
      if (falhas > 0) toast.error(`${falhas} entrega(s) não puderam ser atualizadas para uso offline.`);
    },
    onError: (erro) => toast.error(erro instanceof Error ? erro.message : "Não foi possível preparar o modo offline."),
  });

  const cancelar = useUiMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("cancelar_solicitacao_epi", { _solicitacao_id: id });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Solicitação cancelada.");
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const marcarSemEstoque = useUiMutation({
    mutationFn: async ({ id, codigos, observacao }: { id: string; codigos: string[]; observacao: string }) => {
      const observacaoLimpa = observacao.trim();
      const { error } = await supabase.rpc("marcar_solicitacao_sem_estoque", {
        _solicitacao_id: id,
        _codigos_item: codigos,
        ...(observacaoLimpa ? { _observacao: observacaoLimpa } : {}),
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Solicitação marcada como aguardando estoque.");
      setSolicitacaoSemEstoque(null);
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const liberarEstoque = useUiMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("liberar_solicitacao_estoque", { _solicitacao_id: id });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Estoque regularizado. A solicitação voltou para a fila de atendimento.");
      setSolicitacaoVisualizar(null);
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const devolverAoTst = useUiMutation({
    mutationFn: async ({ id, motivo, observacao }: { id: string; motivo: string; observacao: string }) => {
      const observacaoLimpa = observacao.trim();
      const { error } = await supabase.rpc("devolver_solicitacao_tst", {
        _solicitacao_id: id,
        _motivo: motivo,
        ...(observacaoLimpa ? { _observacao: observacaoLimpa } : {}),
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success("Solicitação devolvida ao TST para correção.");
      setSolicitacaoDevolver(null);
      setSolicitacaoVisualizar(null);
      await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const filtradas = useMemo(() => {
    const termo = buscaLista.trim().toLocaleLowerCase("pt-BR");
    return (solicitacoes ?? []).filter((item) => {
      const statusCompativel = ehAlmoxarife
        ? item.status === "PENDENTE" || item.status === "AGUARDANDO_ESTOQUE" || item.status === "EM_ATENDIMENTO"
        : filtro === "PENDENTES"
          ? item.status === "PENDENTE" || item.status === "AGUARDANDO_ESTOQUE" || item.status === "DEVOLVIDA_TST" || item.status === "EM_ATENDIMENTO"
          : item.status === "CONCLUIDA" || item.status === "CANCELADA";
      if (!statusCompativel) return false;
      if (!termo) return true;

      const texto = [
        item.numero,
        item.colaboradores?.nome,
        item.colaboradores?.re,
        item.obras?.nome,
        ...item.solicitacao_epi_itens.flatMap((epi) => [epi.codigo_item, epi.descricao_item, epi.ca]),
      ]
        .filter((valor) => valor != null)
        .join(" ")
        .toLocaleLowerCase("pt-BR");
      return texto.includes(termo);
    });
  }, [buscaLista, ehAlmoxarife, filtro, solicitacoes]);

  const catalogo = online
    ? { colaboradores: colaboradoresOnline ?? [], epis: episOnline ?? [] }
    : catalogoOffline;

  return (
    <div className="space-y-6">
      <div className="grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-foreground">Solicitações de EPI</h1>
          <p className="text-sm text-muted-foreground">
            {ehAlmoxarife ? "Fila de solicitações para atendimento no almoxarifado." : "Solicite EPIs e acompanhe o atendimento."}
          </p>
        </div>

        <div className="grid min-w-0 gap-2 sm:flex sm:flex-wrap sm:justify-end">
          {podeSolicitar && (
            <Button onClick={() => setDialogTipo("DIGITAL")}>
              <Plus className="mr-2 size-4" />Nova solicitação
            </Button>
          )}

          {ehAlmoxarife && online && retiradasEmAtendimento.length > 0 && (
            <div className="flex min-w-0 flex-wrap items-start gap-2 text-xs">
              {retiradasSemPreparoOffline.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1.5 font-medium text-success">
                  <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
                  Consulta local disponível · {retiradasEmAtendimento.length} entrega(s)
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1.5 font-medium text-warning-foreground">
                    <HardDriveDownload aria-hidden="true" className="size-3.5 shrink-0" />
                    {prepararOffline.isPending ? "Carregando para consulta local..." : `Consulta local não preparada · ${retiradasSemPreparoOffline.length} pendente(s)`}
                  </span>
                  <Button size="sm" variant="ghost" disabled={prepararOffline.isPending} onClick={() => prepararOffline.mutate()}>
                    Preparar
                  </Button>
                </>
              )}
            </div>
          )}

          {podeRegistrarContingencia && (
            <Button variant="outline" disabled={!online} onClick={() => setDialogTipo("CONTINGENCIA")}>
              <FilePenLine className="mr-2 size-4" />Registrar contingência física
            </Button>
          )}
        </div>
      </div>

      <OperationFeedback operation={iniciarEntrega} pending="Abrindo atendimento..." />
<OperationFeedback operation={cancelar} pending="Cancelando solicitação..." />
<OperationFeedback operation={marcarSemEstoque} pending="Atualizando estoque..." />
<OperationFeedback operation={liberarEstoque} pending="Atualizando estoque..." />
<OperationFeedback operation={devolverAoTst} pending="Devolvendo para correção..." />
      <ConnectivityNotice online={online} />

      {sessao?.perfil === "TST" && !online && (
        <div className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
          <WifiOff className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium text-foreground">Sem conexão</p>
            <p className="mt-1 text-muted-foreground">
              A solicitação pode ser salva neste dispositivo; o envio ao servidor ainda não foi confirmado. O mecanismo existente tentará enviá-la ao recuperar conexão. Para entrega imediata, utilize a ficha física assinada de contingência e posterior registro da evidência, em procedimento separado da biometria digital.
            </p>
          </div>
        </div>
      )}

      {ehAlmoxarife && !online && (
        <div className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
          <WifiOff className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium text-foreground">Sem conexão</p>
            <p className="mt-1 text-muted-foreground">
              Os dados abaixo foram carregados anteriormente neste dispositivo e podem estar desatualizados. São somente para consulta, não comprovam reserva de estoque ou autorização atual. A retirada digital exige conexão e biometria válida. Para entrega imediata, use a ficha física assinada e registre a evidência posteriormente no procedimento separado.
            </p>
          </div>
        </div>
      )}

      {sessao?.perfil === "TST" && filaOffline.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm shadow-panel">
          <span className="font-medium text-foreground">{filaOffline.length} solicitação(ões) pendente(s) local(is), sem envio confirmado pelo servidor.</span>
          {online && (
            <Button className="ml-auto" size="sm" variant="outline" disabled={sincronizando} onClick={() => sincronizarOffline(true)}>
              <RefreshCw className={`mr-2 size-4 ${sincronizando ? "animate-spin" : ""}`} />
              {sincronizando ? "Enviando..." : "Sincronizar"}
            </Button>
          )}
        </div>
      )}

      {online && sessao?.perfil === "TST" && filaOffline.length > 0 && <div className="divide-y border-y">{filaOffline.map((item) => <div key={item.id} className="min-w-0 space-y-2 py-3"><p className="break-all font-mono text-xs text-muted-foreground">Referência local: {item.id}</p><PendingQueueNotice status={item.status} sending={sincronizando} /></div>)}</div>}

      <div className="space-y-3">
        <label htmlFor="busca-solicitacoes" className="block text-xs font-medium text-muted-foreground">Buscar solicitações</label>
        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input
            id="busca-solicitacoes" className="pl-9"
            placeholder="Buscar por funcionário, R.E., solicitação, EPI, código ou CA"
            value={buscaLista}
            onChange={(e) => setBuscaLista(e.target.value)}
          />
        </div>
        {!ehAlmoxarife && (
          <div className="flex gap-2 border-b pb-3">
            <Button size="sm" variant={filtro === "PENDENTES" ? "default" : "outline"} onClick={() => setFiltro("PENDENTES")}>Pendentes</Button>
            <Button size="sm" variant={filtro === "HISTORICO" ? "default" : "outline"} onClick={() => setFiltro("HISTORICO")}>Histórico</Button>
          </div>
        )}
        {online && <OperationalListContext status={solicitacoesQuery.status} loaded={solicitacoes?.length ?? 0} shown={filtradas.length} limit={500} filtered={Boolean(buscaLista.trim()) || (!ehAlmoxarife && filtro === "HISTORICO")} />}
      </div>

      {!online && sessao?.perfil === "TST" ? (
        <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
          {filaOffline.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhuma solicitação local aguardando sincronização.</div>
          ) : (
            filaOffline.map((item) => (
              <div key={item.id} className="border-b p-4 last:border-b-0">
                <div className="flex flex-wrap justify-between gap-3">
                  <div className="min-w-0 break-words">
                    <p className="font-medium text-foreground">{item.colaborador_nome}</p>
                    <p className="text-xs text-muted-foreground">R.E. {item.colaborador_re} · {item.obra_nome ?? "Obra"}</p>
                    <p className="mt-2 text-sm">{item.itens.map((epi) => `${epi.descricao_item} · Quantidade: ${epi.quantidade}`).join(" · ")}</p>
                  </div>
                  <div className="min-w-0 space-y-2"><p className="break-all font-mono text-xs text-muted-foreground">Referência local: {item.id}</p><PendingQueueNotice status={item.status} sending={sincronizando} /></div>
                </div>
              </div>
            ))
          )}
        </section>
      ) : !online && ehAlmoxarife ? (
        <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
          {preparacoesAlmoxOffline.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              Nenhuma entrega foi preparada neste dispositivo. Para uma nova entrega imediata, use a ficha física de contingência e guarde-a assinada para registro posterior.
            </div>
          ) : (
            preparacoesAlmoxOffline.map((preparacao) => {
              const snapshot = preparacao.snapshot;
              const statusFila = filaAceitesAlmox.get(preparacao.retiradaId);
              return (
                <div key={preparacao.id} className="border-b p-4 last:border-b-0">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {snapshot.solicitacao_numero ? `Solicitação #${String(snapshot.solicitacao_numero).padStart(6, "0")}` : "Preparação disponível neste dispositivo"}
                      </p>
                      <p className="font-medium text-foreground">{snapshot.colaborador.nome}</p>
                      <p className="text-xs text-muted-foreground">R.E. {snapshot.colaborador.re} · {snapshot.obra.nome}</p>
                      <p className="mt-2 text-sm text-foreground">{snapshot.itens.map((item) => item.descricao_item).join(" · ")}</p>
                    </div>
                    <div className="flex min-w-0 flex-wrap items-start gap-2">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusFila === "CONFLITO" ? "bg-destructive/10 text-destructive" : statusFila ? "bg-warning/15 text-warning-foreground" : "bg-primary/10 text-primary"}`}>
                        {statusFila === "CONFLITO" ? "Conflito legado" : statusFila === "ERRO" ? "Falha no envio legado" : statusFila ? "Pendência legada" : "Somente consulta local"}
                      </span>
                      <Button
                        size="sm"
                        variant={statusFila ? "outline" : "default"}
                        onClick={() => setPreparacaoOfflineVisualizar(preparacao)}
                      >
                        Consultar dados locais
                      </Button>
                    </div>
                  </div>
                  {statusFila && <div className="mt-3"><PendingQueueNotice status={statusFila} legacy /></div>}
                </div>
              );
            })
          )}
        </section>
      ) : (
        <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
          <QueryState query={solicitacoesQuery} empty={filtradas.length === 0} filtered={Boolean(buscaLista.trim()) || filtro === "HISTORICO"} />
          {(solicitacoesQuery.isSuccess ? filtradas : []).map((solicitacao) => {
            const prazo = resumoPrazo(solicitacao.solicitacao_epi_itens);
            return (
              <div key={solicitacao.id} className="min-w-0 border-b p-4 last:border-b-0">
                <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-[110px_minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] xl:items-center [&>div]:min-w-0 [&_p]:break-words">
                  <div>
                    <p className="text-xs text-muted-foreground">Solicitação</p>
                    <p className="font-mono font-semibold text-foreground">#{String(solicitacao.numero).padStart(6, "0")}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(solicitacao.criado_em).toLocaleString("pt-BR")}</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{solicitacao.colaboradores?.nome ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">R.E. {solicitacao.colaboradores?.re ?? "—"} · {solicitacao.obras?.nome ?? "—"}</p>
                    {solicitacao.tipo === "CONTINGENCIA" && <p className="mt-1 text-xs font-medium text-amber-700">Contingência · CONT-{String(solicitacao.numero).padStart(6, "0")}</p>}
                  </div>
                  <div>
                    <ul className="space-y-2" aria-label="EPIs solicitados">
                      {solicitacao.solicitacao_epi_itens.map((item) => <li key={item.id} className="min-w-0">
                        <p className="font-medium text-foreground">{item.descricao_item}</p>
                        <p className="text-xs text-muted-foreground">Código {item.codigo_item} · Quantidade: {item.quantidade} {item.unidade}</p>
                      </li>)}
                    </ul>
                    {solicitacao.solicitacao_epi_itens.length === 0 && <p className="text-sm text-muted-foreground">Nenhum item disponível nos dados da solicitação.</p>}
                    <span className={`mt-2 inline-flex rounded-full px-2 py-1 text-xs font-medium ${classePeriodicidade(prazo)}`}>{rotuloPeriodicidade(prazo)}</span>
                  </div>
                  <div className="space-y-2">
                    <StatusSolicitacao status={solicitacao.status} />
                    <ContextoSolicitacao solicitacao={solicitacao} />
                  </div>
                  <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                    {ehAlmoxarife && solicitacao.tipo === "DIGITAL" && (solicitacao.status === "PENDENTE" || solicitacao.status === "AGUARDANDO_ESTOQUE") && (
                      <Button size="sm" variant="outline" onClick={() => setSolicitacaoVisualizar(solicitacao)}>
                        Ver solicitação
                      </Button>
                    )}
                    {ehAlmoxarife && solicitacao.tipo === "DIGITAL" && solicitacao.status === "EM_ATENDIMENTO" && (
                      <Button size="sm" onClick={() => iniciarEntrega.mutate(solicitacao)} disabled={iniciarEntrega.isPending}>{iniciarEntrega.isPending ? "Abrindo atendimento..." : "Continuar atendimento"}</Button>
                    )}
                    {(sessao?.perfil === "QSMS_ADMIN" || sessao?.perfil === "TST") && solicitacao.status === "CONCLUIDA" && solicitacao.retirada_id && (
                      <Button asChild size="sm" variant="outline"><Link to="/retiradas/$retiradaId" params={{ retiradaId: solicitacao.retirada_id }}>Ver retirada</Link></Button>
                    )}
                    {podeSolicitar && solicitacao.tipo === "DIGITAL" && (solicitacao.status === "PENDENTE" || solicitacao.status === "AGUARDANDO_ESTOQUE" || solicitacao.status === "DEVOLVIDA_TST") && (
                      <>
                        <Button size="sm" variant="outline" disabled={!online} onClick={() => setSolicitacaoEditar(solicitacao)}>
                          <Pencil className="mr-1.5 size-4" />{solicitacao.status === "DEVOLVIDA_TST" ? "Corrigir e reenviar" : "Editar"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => cancelar.mutate(solicitacao.id)} disabled={cancelar.isPending}>Cancelar</Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {(podeSolicitar || podeRegistrarContingencia) && (
        <FormularioSolicitacao
          aberto={dialogTipo !== null || solicitacaoEditar !== null}
          tipo={solicitacaoEditar ? "DIGITAL" : dialogTipo ?? "DIGITAL"}
          solicitacaoEditar={solicitacaoEditar}
          online={online}
          userId={sessao?.userId ?? ""}
          colaboradores={catalogo.colaboradores}
          epis={catalogo.epis}
          onFechar={() => { setDialogTipo(null); setSolicitacaoEditar(null); }}
          onSalvo={async () => {
            setDialogTipo(null);
            setSolicitacaoEditar(null);
            await recarregarFilaOffline();
            await queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] });
            await queryClient.invalidateQueries({ queryKey: ["retiradas"] });
          }}
        />
      )}

      <DialogDetalheSolicitacao
        solicitacao={solicitacaoVisualizar}
        iniciando={iniciarEntrega.isPending}
        liberandoEstoque={liberarEstoque.isPending}
        devolvendo={devolverAoTst.isPending}
        onFechar={() => { if (!iniciarEntrega.isDispatching() && !liberarEstoque.isDispatching()) setSolicitacaoVisualizar(null); }}
        onSemEstoque={(solicitacao) => {
          setSolicitacaoVisualizar(null);
          setSolicitacaoSemEstoque(solicitacao);
        }}
        onAtender={(solicitacao) => {
          iniciarEntrega.mutate(solicitacao);
        }}
        onEstoqueDisponivel={(solicitacao) => {
          liberarEstoque.mutate(solicitacao.id);
        }}
        onDevolver={(solicitacao) => {
          setSolicitacaoVisualizar(null);
          setSolicitacaoDevolver(solicitacao);
        }}
      />

      <DialogSemEstoque
        solicitacao={solicitacaoSemEstoque}
        salvando={marcarSemEstoque.isPending}
        onFechar={() => setSolicitacaoSemEstoque(null)}
        onConfirmar={(codigos, observacao) => {
          if (!solicitacaoSemEstoque) return;
          marcarSemEstoque.mutate({ id: solicitacaoSemEstoque.id, codigos, observacao });
        }}
      />

      <DialogDevolverAoTst
        solicitacao={solicitacaoDevolver}
        salvando={devolverAoTst.isPending}
        onFechar={() => setSolicitacaoDevolver(null)}
        onConfirmar={(motivo, observacao) => {
          if (!solicitacaoDevolver) return;
          devolverAoTst.mutate({ id: solicitacaoDevolver.id, motivo, observacao });
        }}
      />

      <Dialog
        open={Boolean(preparacaoOfflineVisualizar)}
        onOpenChange={(aberto) => { if (!aberto) setPreparacaoOfflineVisualizar(null); }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          {preparacaoOfflineVisualizar && (() => {
            const snapshot = preparacaoOfflineVisualizar.snapshot;
            return (
              <>
                <DialogHeader>
                  <DialogTitle>
                    {snapshot.solicitacao_numero
                      ? `Solicitação #${String(snapshot.solicitacao_numero).padStart(6, "0")}`
                      : "Preparação disponível neste dispositivo"}
                  </DialogTitle>
                  <DialogDescription>
                    Consulta de preparação salva anteriormente neste dispositivo. Não comprova retirada concluída.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <LocalPreparationNotice />

                  <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Colaborador</p>
                      <p className="font-medium text-foreground">{snapshot.colaborador.nome}</p>
                      <p className="text-xs text-muted-foreground">R.E. {snapshot.colaborador.re}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Obra</p>
                      <p className="font-medium text-foreground">{snapshot.obra.nome}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Função</p>
                      <p className="font-medium text-foreground">{snapshot.colaborador.funcao ?? "Não informada"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Data da retirada</p>
                      <p className="font-medium text-foreground">{new Date(snapshot.data_retirada).toLocaleString("pt-BR")}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="font-medium text-foreground">EPIs preparados</p>
                      <p className="text-xs text-muted-foreground">Dados salvos neste dispositivo no momento da preparação offline.</p>
                    </div>
                    {snapshot.itens.map((item) => {
                      const controle = item.retirada_item_controle ?? null;
                      return (
                        <div key={item.id} className="rounded-lg border p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-medium text-foreground">{item.descricao_item}</p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Código {item.codigo_item ?? "—"} · CA {item.ca ?? "—"}
                              </p>
                            </div>
                            <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-foreground">
                              {item.quantidade} {item.unidade ?? "UN"}
                            </span>
                          </div>

                          <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                            <div>
                              <p className="text-xs text-muted-foreground">Motivo</p>
                              <p className="text-foreground">{item.motivo_solicitacao ?? "Não informado"}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Periodicidade</p>
                              <span className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-medium ${classePeriodicidade(controle?.status)}`}>
                                {rotuloPeriodicidade(controle?.status)}
                              </span>
                            </div>
                          </div>
                          {item.observacao_solicitacao && (
                            <div className="mt-3">
                              <p className="text-xs text-muted-foreground">Observação</p>
                              <p className="text-sm text-foreground">{item.observacao_solicitacao}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
                    Preparado em {new Date(preparacaoOfflineVisualizar.preparadoEm).toLocaleString("pt-BR")} · prazo da preparação salvo: {new Date(preparacaoOfflineVisualizar.validoAte).toLocaleString("pt-BR")}. Não comprova autorização atual.
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" onClick={() => setPreparacaoOfflineVisualizar(null)}>Fechar</Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FormularioSolicitacao({
  aberto,
  tipo,
  solicitacaoEditar,
  online,
  userId,
  colaboradores,
  epis,
  onFechar,
  onSalvo,
}: {
  aberto: boolean;
  tipo: "DIGITAL" | "CONTINGENCIA";
  solicitacaoEditar: Solicitacao | null;
  online: boolean;
  userId: string;
  colaboradores: ColaboradorSolicitacaoCache[];
  epis: EpiSolicitacaoCache[];
  onFechar: () => void;
  onSalvo: () => Promise<void>;
}) {
  const [buscaColaborador, setBuscaColaborador] = useState("");
  const [colaboradorId, setColaboradorId] = useState("");
  const [buscaEpi, setBuscaEpi] = useState("");
  const [itens, setItens] = useState<ItemForm[]>([]);
  const [observacao, setObservacao] = useState("");
  const [dataContingencia, setDataContingencia] = useState(dataHoraLocalAgora());
  const [avaliacoes, setAvaliacoes] = useState<Record<string, Avaliacao | null>>({});
  const [salvando, setSalvando] = useState(false);
  const salvarGate = useRef(createUiSingleFlight());
  const [resultadoIndeterminado, setResultadoIndeterminado] = useState(false);
  const [clientToken, setClientToken] = useState(() => crypto.randomUUID());
  const [arquivoContingencia, setArquivoContingencia] = useState<File | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setBuscaColaborador("");
    setBuscaEpi("");
    setDataContingencia(dataHoraLocalAgora());
    setClientToken(crypto.randomUUID());
    setArquivoContingencia(null);

    if (solicitacaoEditar) {
      setColaboradorId(solicitacaoEditar.colaboradores?.id ?? "");
      setItens(solicitacaoEditar.solicitacao_epi_itens.map((item) => ({
        codigo_item: item.codigo_item,
        descricao_item: item.descricao_item,
        ca: item.ca ?? null,
        quantidade: item.quantidade,
        motivo: item.motivo,
        observacao: item.observacao ?? "",
      })));
      setObservacao(solicitacaoEditar.observacao ?? "");
      setAvaliacoes(Object.fromEntries(solicitacaoEditar.solicitacao_epi_itens.map((item) => [item.codigo_item, {
        prazo_status: item.prazo_status,
        severidade_aplicada: null,
        periodicidade_dias: item.periodicidade_dias,
        retirada_anterior_em: item.retirada_anterior_em,
        retirada_permitida_em: item.retirada_permitida_em,
        dias_antecipacao: item.dias_antecipacao,
      }])));
    } else {
      setColaboradorId("");
      setItens([]);
      setObservacao("");
      setAvaliacoes({});
    }
  }, [aberto, tipo, solicitacaoEditar?.id]);

  const colaborador = colaboradores.find((item) => item.id === colaboradorId) ?? null;
  const colaboradoresFiltrados = useMemo(() => {
    const termo = buscaColaborador.trim().toLowerCase();
    if (!termo || colaboradorId) return [];
    return colaboradores.filter((item) => `${item.nome} ${item.re} ${item.obra_nome ?? ""}`.toLowerCase().includes(termo)).slice(0, 8);
  }, [buscaColaborador, colaboradorId, colaboradores]);

  const episFiltrados = useMemo(() => {
    const termo = buscaEpi.trim().toLowerCase();
    if (!termo) return [];
    const selecionados = new Set(itens.map((item) => item.codigo_item));
    return epis.filter((item) => !selecionados.has(item.codigo_item) && `${item.codigo_item} ${item.descricao_item} ${item.ca ?? ""}`.toLowerCase().includes(termo)).slice(0, 8);
  }, [buscaEpi, epis, itens]);

  async function avaliar(codigo: string) {
    if (!online || !colaboradorId) {
      setAvaliacoes((atual) => ({ ...atual, [codigo]: null }));
      return;
    }
    const referencia = tipo === "CONTINGENCIA" ? dataLocalParaIso(dataContingencia) : new Date().toISOString();
    if (!referencia) return;
    const { data, error } = await supabase.rpc("consultar_periodicidade_epi", {
      _colaborador_id: colaboradorId,
      _codigo_item: codigo,
      _data_referencia: referencia,
    });
    if (error) {
      setAvaliacoes((atual) => ({ ...atual, [codigo]: null }));
      return;
    }
    const linha = data?.[0] as Avaliacao | undefined;
    setAvaliacoes((atual) => ({ ...atual, [codigo]: linha ?? null }));
  }

  useEffect(() => {
    if (!colaboradorId) return;
    for (const item of itens) void avaliar(item.codigo_item);
  }, [colaboradorId, tipo, dataContingencia, online]);

  function adicionarEpi(epi: EpiSolicitacaoCache) {
    setItens((atual) => [...atual, { codigo_item: epi.codigo_item, descricao_item: epi.descricao_item, ca: epi.ca ?? null, quantidade: 1, motivo: "", observacao: "" }]);
    setBuscaEpi("");
    void avaliar(epi.codigo_item);
  }

  function atualizarItem(codigo: string, alteracao: Partial<ItemForm>) {
    setItens((atual) => atual.map((item) => item.codigo_item === codigo ? { ...item, ...alteracao } : item));
  }

  function removerItem(codigo: string) {
    setItens((atual) => atual.filter((item) => item.codigo_item !== codigo));
    setAvaliacoes((atual) => {
      const novo = { ...atual };
      delete novo[codigo];
      return novo;
    });
  }

  async function salvar() {
    if (salvarGate.current.busy) return;
    if (!colaboradorId) {
      toast.error("Selecione o colaborador.");
      return;
    }
    if (itens.length === 0) {
      toast.error("Inclua pelo menos um EPI.");
      return;
    }
    if (itens.some((item) => !Number.isFinite(item.quantidade) || item.quantidade <= 0)) {
      toast.error("Informe quantidades válidas.");
      return;
    }
    if (itens.some((item) => !item.motivo)) {
      toast.error("Informe o motivo de cada EPI.");
      return;
    }
    if (tipo === "CONTINGENCIA") {
      if (!dataLocalParaIso(dataContingencia)) {
        toast.error("Informe a data real da retirada.");
        return;
      }
      if (!online) {
        toast.error("A contingência deve ser registrada quando houver conexão com a internet.");
        return;
      }
      if (!arquivoContingencia) {
        toast.error("Anexe a ficha física assinada do colaborador.");
        return;
      }
      if (!mimeContingencia(arquivoContingencia)) {
        toast.error("A ficha deve ser PDF, JPG ou PNG.");
        return;
      }
      if (arquivoContingencia.size > LIMITE_CONTINGENCIA_BYTES) {
        toast.error("O arquivo da ficha deve ter no máximo 10 MB.");
        return;
      }
    }

    await salvarGate.current.run(async () => {
    setResultadoIndeterminado(false);
    setSalvando(true);
    try {
      const payload = itens.map((item) => ({
        codigo_item: item.codigo_item,
        descricao_item: item.descricao_item,
        ca: item.ca ?? null,
        quantidade: item.quantidade,
        motivo: item.motivo,
        observacao: item.observacao.trim() || null,
      })) as unknown as Json;

      if (tipo === "DIGITAL" && !online) {
        if (solicitacaoEditar) throw new Error("A edição de uma solicitação já sincronizada exige conexão com a internet.");
        if (!colaborador) throw new Error("Colaborador indisponível no catálogo offline.");
        await enfileirarSolicitacaoOffline({
          id: clientToken,
          userId,
          colaborador_id: colaborador.id,
          colaborador_nome: colaborador.nome,
          colaborador_re: colaborador.re,
          obra_nome: colaborador.obra_nome,
          itens: itens.map((item) => ({ ...item, observacao: item.observacao.trim() || null })),
          observacao: observacao.trim() || null,
          criadoEm: new Date().toISOString(),
        });
        toast.success("Solicitação salva localmente. O envio ao servidor ainda não foi confirmado.");
        await onSalvo();
        return;
      }

      if (tipo === "DIGITAL") {
        if (solicitacaoEditar) {
          const observacaoLimpa = observacao.trim();
          const { data, error } = await supabase.rpc("atualizar_solicitacao_epi", {
            _solicitacao_id: solicitacaoEditar.id,
            _colaborador_id: colaboradorId,
            _itens: payload,
            ...(observacaoLimpa ? { _observacao: observacaoLimpa } : {}),
          });
          if (error) throw error;
          const numero = data?.[0]?.numero ?? solicitacaoEditar.numero;
          toast.success(solicitacaoEditar.status === "DEVOLVIDA_TST"
            ? `Solicitação #${String(numero).padStart(6, "0")} corrigida e reenviada ao almoxarifado.`
            : `Solicitação #${String(numero).padStart(6, "0")} atualizada.`);
        } else {
          const observacaoLimpa = observacao.trim();
          const { data, error } = await supabase.rpc("criar_solicitacao_epi", {
            _colaborador_id: colaboradorId,
            _itens: payload,
            ...(observacaoLimpa ? { _observacao: observacaoLimpa } : {}),
            _client_token: clientToken,
          });
          if (error) throw error;
          const numero = data?.[0]?.numero;
          toast.success(numero ? `Solicitação #${String(numero).padStart(6, "0")} enviada ao almoxarifado.` : "Solicitação enviada ao almoxarifado.");
        }
      } else {
        const dataIso = dataLocalParaIso(dataContingencia);
        if (!dataIso || !arquivoContingencia) throw new Error("Dados da contingência incompletos.");

        const arquivoMime = mimeContingencia(arquivoContingencia);
        if (!arquivoMime) throw new Error("A ficha deve ser PDF, JPG ou PNG.");
        const arquivoHash = await sha256Arquivo(arquivoContingencia);
        const extensao = extensaoContingencia(arquivoMime);
        const caminhoArquivo = `fichas/${userId}/${clientToken}/ficha.${extensao}`;

        const { error: uploadError } = await supabase.storage
          .from("contingencias")
          .upload(caminhoArquivo, arquivoContingencia, {
            contentType: arquivoMime,
            upsert: false,
          });
        if (uploadError) throw new Error(`Não foi possível anexar a ficha física: ${uploadError.message}`);

        try {
          const observacaoLimpa = observacao.trim();
          const { data, error } = await supabase.rpc("registrar_contingencia_epi", {
            _colaborador_id: colaboradorId,
            _data_retirada: dataIso,
            _itens: payload,
            _arquivo_path: caminhoArquivo,
            _arquivo_nome: arquivoContingencia.name,
            _arquivo_mime: arquivoMime,
            _arquivo_tamanho: arquivoContingencia.size,
            _arquivo_sha256: arquivoHash,
            ...(observacaoLimpa ? { _observacao: observacaoLimpa } : {}),
            _client_token: clientToken,
          });
          if (error) throw error;
          const codigo = data?.[0]?.codigo_contingencia;
          const numero = data?.[0]?.numero;
          toast.success(codigo ? `Contingência ${codigo} registrada com a ficha física.` : numero ? `Contingência CONT-${String(numero).padStart(6, "0")} registrada.` : "Contingência registrada.");
        } catch (erroRegistro) {
          // Se a RPC falhar antes de vincular o arquivo, a policy permite remover o upload órfão.
          // Se o registro tiver sido concluído e apenas a resposta tiver se perdido, a exclusão será bloqueada.
          await supabase.storage.from("contingencias").remove([caminhoArquivo]).catch(() => undefined);
          throw erroRegistro;
        }
      }
      await onSalvo();
    } catch (erro) {
      setResultadoIndeterminado(true);
      toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.");
    } finally {
      setSalvando(false);
    }
    });
  }

  return (
    <Dialog open={aberto} onOpenChange={(valor) => { if (!valor && !salvarGate.current.busy) onFechar(); }}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{solicitacaoEditar ? `${solicitacaoEditar.status === "DEVOLVIDA_TST" ? "Corrigir" : "Editar"} solicitação #${String(solicitacaoEditar.numero).padStart(6, "0")}` : tipo === "DIGITAL" ? "Nova solicitação de EPI" : "Registrar contingência física"}</DialogTitle>
          <DialogDescription>
            {solicitacaoEditar
              ? solicitacaoEditar.status === "DEVOLVIDA_TST"
                ? "Confira o motivo e ajuste os itens antes de reenviar ao almoxarifado. A correção mantém o número original desta solicitação."
                : "A edição é permitida enquanto o almoxarifado ainda não iniciou o atendimento. Ao salvar, a periodicidade será recalculada."
              : tipo === "DIGITAL"
                ? online ? "A solicitação ficará disponível para o almoxarifado da obra." : "Catálogo carregado anteriormente neste dispositivo; pode estar desatualizado. A solicitação salva localmente permanece sem envio confirmado."
                : "Registre a evidência da entrega realizada com ficha física assinada. Procedimento separado da verificação biométrica digital; não é biometria offline."}
          </DialogDescription>
        </DialogHeader>

        {solicitacaoEditar?.status === "DEVOLVIDA_TST" && <ContextoSolicitacao solicitacao={solicitacaoEditar} />}

        <fieldset disabled={salvando} aria-busy={salvando} className="min-w-0 space-y-5">
          <div className="space-y-2">
            <Label>Colaborador</Label>
            {colaborador ? (
              <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-3">
                <div><p className="font-medium">{colaborador.nome}</p><p className="text-xs text-muted-foreground">R.E. {colaborador.re} · {colaborador.obra_nome ?? "Obra não identificada"}</p></div>
                <Button variant="ghost" size="sm" onClick={() => { setColaboradorId(""); setBuscaColaborador(""); setAvaliacoes({}); }}>Trocar</Button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Buscar por nome ou R.E." value={buscaColaborador} onChange={(e) => setBuscaColaborador(e.target.value)} />
                {colaboradoresFiltrados.length > 0 && (
                  <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg">
                    {colaboradoresFiltrados.map((item) => (
                      <button key={item.id} type="button" className="block w-full border-b px-3 py-2 text-left text-sm last:border-b-0 hover:bg-muted" onClick={() => { setColaboradorId(item.id); setBuscaColaborador(""); }}>
                        <span className="font-medium">{item.nome}</span><span className="ml-2 text-xs text-muted-foreground">R.E. {item.re} · {item.obra_nome ?? "—"}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {tipo === "CONTINGENCIA" && (
            <div className="space-y-4 rounded-lg border border-amber-200 bg-amber-50/60 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="data-contingencia">Data/hora real da retirada</Label>
                <Input id="data-contingencia" type="datetime-local" value={dataContingencia} onChange={(e) => setDataContingencia(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ficha-contingencia">Ficha física assinada</Label>
                <Input
                  id="ficha-contingencia"
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setArquivoContingencia(e.target.files?.[0] ?? null)}
                />
                <p className="text-xs text-muted-foreground">Obrigatório. Envie a ficha inteira assinada em PDF, JPG ou PNG, com até 10 MB.</p>
                {arquivoContingencia && (
                  <div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-xs">
                    <FileUp className="size-4 text-primary" />
                    <span className="min-w-0 flex-1 truncate font-medium">{arquivoContingencia.name}</span>
                    <span className="text-muted-foreground">{(arquivoContingencia.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">O código CONT será gerado automaticamente. A ficha anexada será preservada como evidência da assinatura manual.</p>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label>EPIs</Label><span className="text-xs text-muted-foreground">{itens.length} item(ns)</span></div>
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Buscar EPI por código, descrição ou CA" value={buscaEpi} onChange={(e) => setBuscaEpi(e.target.value)} disabled={!colaboradorId} />
              {episFiltrados.length > 0 && (
                <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg">
                  {episFiltrados.map((epi) => (
                    <button key={epi.codigo_item} type="button" className="block w-full border-b px-3 py-2 text-left text-sm last:border-b-0 hover:bg-muted" onClick={() => adicionarEpi(epi)}>
                      <span className="font-medium">{epi.descricao_item}</span><span className="ml-2 text-xs text-muted-foreground">{epi.codigo_item}{epi.ca ? ` · CA ${epi.ca}` : ""}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {itens.map((item) => {
              const avaliacao = avaliacoes[item.codigo_item];
              return (
                <div key={item.codigo_item} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="font-medium text-foreground">{item.descricao_item}</p><p className="text-xs text-muted-foreground">Código {item.codigo_item} · CA {item.ca ?? "não informado pelo SIGOB"}</p></div>
                    <Button type="button" size="icon" variant="ghost" onClick={() => removerItem(item.codigo_item)} aria-label="Remover EPI"><Trash2 className="size-4" /></Button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[100px_1fr]">
                    <div className="space-y-1.5"><Label>Qtd.</Label><Input type="number" min="0.001" step="0.001" value={item.quantidade} onChange={(e) => atualizarItem(item.codigo_item, { quantidade: Number(e.target.value) })} /></div>
                    <div className="space-y-1.5">
                      <Label>Motivo</Label>
                      <Select value={item.motivo} onValueChange={(valor) => atualizarItem(item.codigo_item, { motivo: valor })}>
                        <SelectTrigger><SelectValue placeholder="Selecione o motivo" /></SelectTrigger>
                        <SelectContent>{MOTIVOS.map(([valor, rotulo]) => <SelectItem key={valor} value={valor}>{rotulo}</SelectItem>)}</SelectContent>
                      </Select>
                      {tipo === "DIGITAL" && item.motivo === "PERDA" && (
                        <p className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs text-amber-900">
                          A reposição por perda gera automaticamente um Vale Desconto para avaliação do Gestor da Obra. A entrega do EPI não fica bloqueada por essa avaliação.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5"><Label>Observação do item <span className="font-normal text-muted-foreground">(opcional)</span></Label><Input value={item.observacao} onChange={(e) => atualizarItem(item.codigo_item, { observacao: e.target.value })} /></div>
                  <div className="mt-3 text-xs">
                    {!online ? (
                      <span className="text-muted-foreground">Prazo será validado quando a solicitação sincronizar.</span>
                    ) : avaliacao ? (
                      <span className={`inline-flex rounded-full px-2 py-1 font-medium ${classePeriodicidade(avaliacao.prazo_status)}`}>
                        {rotuloPeriodicidade(avaliacao.prazo_status)}{avaliacao.dias_antecipacao ? ` · ${avaliacao.dias_antecipacao} dia(s) antes` : ""}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Consultando periodicidade...</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5"><Label htmlFor="observacao-solicitacao">Observação geral <span className="font-normal text-muted-foreground">(opcional)</span></Label><Textarea id="observacao-solicitacao" rows={3} value={observacao} onChange={(e) => setObservacao(e.target.value)} /></div>
        </fieldset>
        {salvando && <p role="status">Salvando solicitação... Aguarde a resposta.</p>}
        {resultadoIndeterminado && <p role="alert" className="text-sm text-destructive">Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.</p>}

        <DialogFooter>
          <Button variant="outline" onClick={onFechar} disabled={salvando}>Cancelar</Button>
          <Button onClick={salvar} disabled={salvando || !colaboradorId || itens.length === 0 || (tipo === "CONTINGENCIA" && !arquivoContingencia)}>{salvando ? "Salvando..." : solicitacaoEditar ? solicitacaoEditar.status === "DEVOLVIDA_TST" ? "Salvar correção e reenviar" : "Salvar alterações" : tipo === "DIGITAL" ? online ? "Enviar ao almoxarifado" : "Salvar neste dispositivo" : "Registrar contingência"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function DialogDetalheSolicitacao({
  solicitacao,
  iniciando,
  liberandoEstoque,
  devolvendo,
  onFechar,
  onSemEstoque,
  onAtender,
  onEstoqueDisponivel,
  onDevolver,
}: {
  solicitacao: Solicitacao | null;
  iniciando: boolean;
  liberandoEstoque: boolean;
  devolvendo: boolean;
  onFechar: () => void;
  onSemEstoque: (solicitacao: Solicitacao) => void;
  onAtender: (solicitacao: Solicitacao) => void;
  onEstoqueDisponivel: (solicitacao: Solicitacao) => void;
  onDevolver: (solicitacao: Solicitacao) => void;
}) {
  const temPerda = Boolean(solicitacao?.tipo === "DIGITAL" && solicitacao.solicitacao_epi_itens.some((item) => item.motivo === "PERDA"));
  const { data: valeDesconto } = useQuery<ValeDescontoStatusResumo | null>({
    queryKey: ["vale-desconto-solicitacao", solicitacao?.id],
    enabled: Boolean(solicitacao?.id && temPerda && (typeof navigator === "undefined" || navigator.onLine)),
    queryFn: async () => {
      if (!solicitacao?.id) return null;
      const { data, error } = await supabase.rpc("obter_status_vale_desconto_solicitacao", { _solicitacao_id: solicitacao.id });
      if (error) throw error;
      return (data?.[0] as ValeDescontoStatusResumo | undefined) ?? null;
    },
  });

  if (!solicitacao) return null;

  return (
    <Dialog open onOpenChange={(aberto) => { if (!aberto && !iniciando && !liberandoEstoque && !devolvendo) onFechar(); }}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Solicitação #{String(solicitacao.numero).padStart(6, "0")}</DialogTitle>
          <DialogDescription>
            Confira os EPIs e as quantidades deste pedido. Iniciar atendimento não confirma a entrega ao colaborador.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-lg border bg-muted/20 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Colaborador</p>
              <p className="mt-1 font-medium text-foreground">{solicitacao.colaboradores?.nome ?? "—"}</p>
              <p className="text-xs text-muted-foreground">R.E. {solicitacao.colaboradores?.re ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Obra</p>
              <p className="mt-1 font-medium text-foreground">{solicitacao.obras?.nome ?? "—"}</p>
              <div className="mt-1"><StatusSolicitacao status={solicitacao.status} /></div>
            </div>
          </div>

          <ContextoSolicitacao solicitacao={solicitacao} />
          <p className="text-xs text-muted-foreground">Criada em {new Date(solicitacao.criado_em).toLocaleString("pt-BR")}</p>

          <div className="overflow-hidden rounded-lg border">
            <div className="divide-y">
              {solicitacao.solicitacao_epi_itens.map((item) => (
                <div key={item.id} className="grid min-w-0 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] [&_p]:break-words">
                  <div>
                    <p className="font-medium text-foreground">{item.descricao_item}</p>
                    <p className="text-xs text-muted-foreground">Código {item.codigo_item} · CA {item.ca ?? "não informado pelo SIGOB"} · {item.quantidade} {item.unidade}</p>
                    <p className="mt-2 text-sm text-foreground"><strong>Motivo:</strong> {rotuloMotivoSolicitacao(item.motivo)}</p>
                    {solicitacao.tipo === "DIGITAL" && item.motivo === "PERDA" && (
                      <p className="mt-1 text-xs font-medium text-amber-800">Vale Desconto gerado automaticamente para avaliação da Gestão da Obra.</p>
                    )}
                    {item.observacao && <p className="mt-1 text-xs text-muted-foreground">{item.observacao}</p>}
                    {item.indisponivel_estoque && (
                      <p className="mt-2 text-xs font-medium text-warning-foreground">Material indisponível informado pelo almoxarifado{item.estoque_observacao ? ` · ${item.estoque_observacao}` : ""}</p>
                    )}
                  </div>
                  <div className="sm:text-right">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${classePeriodicidade(item.prazo_status)}`}>{rotuloPeriodicidade(item.prazo_status)}</span>
                    {item.retirada_permitida_em && item.prazo_status === "ANTECIPADA" && (
                      <p className="mt-1 text-xs text-muted-foreground">Permitida em {new Date(item.retirada_permitida_em).toLocaleDateString("pt-BR")}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {solicitacao.observacao && (
            <div className="rounded-lg border bg-muted/20 p-3 text-sm">
              <strong>Observação da solicitação:</strong> {solicitacao.observacao}
            </div>
          )}

          {temPerda && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-sm">
              <p className="font-medium text-foreground">Vale Desconto por perda</p>
              {valeDesconto ? (
                <p className="mt-1 text-muted-foreground">VD-{String(valeDesconto.numero).padStart(6, "0")} · {rotuloValeDesconto(valeDesconto.status)}</p>
              ) : (
                <p className="mt-1 text-muted-foreground">O Vale é criado automaticamente para os itens com motivo Perda e será acompanhado pela Gestão da Obra.</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">A entrega do EPI não fica bloqueada pela decisão do Vale.</p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={onFechar} disabled={iniciando || liberandoEstoque || devolvendo}>Fechar</Button>
          {solicitacao.status === "PENDENTE" && (
            <>
              <Button variant="outline" onClick={() => onDevolver(solicitacao)} disabled={iniciando || devolvendo}>
                <RotateCcw className="mr-1.5 size-4" />Devolver ao TST
              </Button>
              <Button variant="outline" onClick={() => onSemEstoque(solicitacao)} disabled={iniciando || devolvendo}>
                <PackageX className="mr-1.5 size-4" />Sem estoque
              </Button>
              <Button onClick={() => onAtender(solicitacao)} disabled={iniciando || devolvendo}>
                {iniciando ? "Iniciando..." : "Iniciar atendimento"}
              </Button>
            </>
          )}
          {solicitacao.status === "AGUARDANDO_ESTOQUE" && (
            <>
              <Button variant="outline" onClick={() => onDevolver(solicitacao)} disabled={liberandoEstoque || devolvendo}>
                <RotateCcw className="mr-1.5 size-4" />Devolver ao TST
              </Button>
              <Button variant="outline" onClick={() => onSemEstoque(solicitacao)} disabled={liberandoEstoque || devolvendo}>
                <PackageX className="mr-1.5 size-4" />Atualizar itens sem estoque
              </Button>
              <Button onClick={() => onEstoqueDisponivel(solicitacao)} disabled={liberandoEstoque || devolvendo}>
                <PackageCheck className="mr-1.5 size-4" />{liberandoEstoque ? "Atualizando..." : "Estoque disponível"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function DialogDevolverAoTst({
  solicitacao,
  salvando,
  onFechar,
  onConfirmar,
}: {
  solicitacao: Solicitacao | null;
  salvando: boolean;
  onFechar: () => void;
  onConfirmar: (motivo: string, observacao: string) => void;
}) {
  const [motivo, setMotivo] = useState("");
  const [observacao, setObservacao] = useState("");

  useEffect(() => {
    if (!solicitacao) return;
    setMotivo("");
    setObservacao("");
  }, [solicitacao?.id]);

  const exigeObservacao = motivo === "OUTRO";

  return (
    <Dialog open={Boolean(solicitacao)} onOpenChange={(aberto) => { if (!aberto && !salvando) onFechar(); }}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Devolver para correção{solicitacao ? ` · #${String(solicitacao.numero).padStart(6, "0")}` : ""}</DialogTitle>
          <DialogDescription>
            Informe o motivo da correção. Após o registro da devolução, o TST poderá corrigir e reenviar o mesmo pedido, mantendo o número original.
          </DialogDescription>
        </DialogHeader>

        <fieldset disabled={salvando} aria-busy={salvando} className="min-w-0 space-y-4">
          {solicitacao && (
            <div className="rounded-lg border bg-muted/20 p-3 text-sm">
              <p className="font-medium text-foreground">#{String(solicitacao.numero).padStart(6, "0")} · {solicitacao.colaboradores?.nome ?? "—"}</p>
              <p className="mt-1 text-xs text-muted-foreground">R.E. {solicitacao.colaboradores?.re ?? "—"} · {solicitacao.obras?.nome ?? "—"}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="motivo-devolucao">Motivo da devolução</Label>
            <Select value={motivo} onValueChange={setMotivo}>
              <SelectTrigger id="motivo-devolucao"><SelectValue placeholder="Selecione o motivo" /></SelectTrigger>
              <SelectContent>
                {MOTIVOS_DEVOLUCAO.map(([codigo, rotulo]) => (
                  <SelectItem key={codigo} value={codigo}>{rotulo}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="observacao-devolucao">Observação {exigeObservacao ? <span className="text-destructive">*</span> : <span className="font-normal text-muted-foreground">(opcional)</span>}</Label>
            <Textarea
              id="observacao-devolucao"
              rows={3}
              value={observacao}
              onChange={(event) => setObservacao(event.target.value)}
              placeholder={motivo === "EPI_DIVERGENTE" ? "Ex.: EPI solicitado não corresponde à necessidade informada." : "Detalhe a situação, se necessário."}
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Para falta de material, continue usando o fluxo <strong>Sem estoque</strong>. A devolução é destinada a correções da solicitação.
          </p>
        </fieldset>
        {salvando && <p role="status">Devolvendo para correção... Aguarde a resposta.</p>}

        <DialogFooter>
          <Button variant="outline" onClick={onFechar} disabled={salvando}>Voltar</Button>
          <Button
            onClick={() => onConfirmar(motivo, observacao)}
            disabled={salvando || !motivo || (exigeObservacao && !observacao.trim())}
          >
            <RotateCcw className="mr-1.5 size-4" />{salvando ? "Devolvendo..." : "Devolver ao TST"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function DialogSemEstoque({
  solicitacao,
  salvando,
  onFechar,
  onConfirmar,
}: {
  solicitacao: Solicitacao | null;
  salvando: boolean;
  onFechar: () => void;
  onConfirmar: (codigos: string[], observacao: string) => void;
}) {
  const [codigos, setCodigos] = useState<string[]>([]);
  const [observacao, setObservacao] = useState("");

  useEffect(() => {
    if (!solicitacao) return;
    const marcados = solicitacao.solicitacao_epi_itens.filter((item) => item.indisponivel_estoque).map((item) => item.codigo_item);
    setCodigos(marcados);
    setObservacao(solicitacao.estoque_observacao ?? "");
  }, [solicitacao?.id]);

  function alternar(codigo: string, marcado: boolean) {
    setCodigos((atual) => marcado ? Array.from(new Set([...atual, codigo])) : atual.filter((item) => item !== codigo));
  }

  return (
    <Dialog open={Boolean(solicitacao)} onOpenChange={(aberto) => { if (!aberto && !salvando) onFechar(); }}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Aguardar material{solicitacao ? ` · #${String(solicitacao.numero).padStart(6, "0")}` : ""}</DialogTitle>
          <DialogDescription>
            Selecione os materiais indisponíveis. Após salvar, o mesmo pedido permanecerá em acompanhamento, aguardando estoque, sem cancelamento automático.
          </DialogDescription>
        </DialogHeader>
        <fieldset disabled={salvando} aria-busy={salvando} className="min-w-0 space-y-4">
          <div className="space-y-2">
            {solicitacao?.solicitacao_epi_itens.map((item) => (
              <label key={item.id} className="flex items-start gap-3 rounded-lg border p-3 text-sm">
                <Checkbox checked={codigos.includes(item.codigo_item)} onCheckedChange={(valor) => alternar(item.codigo_item, valor === true)} className="mt-0.5" />
                <span className="min-w-0 break-words"><strong>{item.descricao_item}</strong><span className="block text-xs text-muted-foreground">Código {item.codigo_item} · CA {item.ca ?? "não informado pelo SIGOB"} · {item.quantidade} {item.unidade}</span></span>
              </label>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="observacao-estoque">Observação <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Textarea id="observacao-estoque" rows={3} value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Informe a indisponibilidade observada, sem presumir uma data de reposição" />
          </div>
          <p className="text-xs text-muted-foreground">Para manter um único aceite, esta versão não faz entrega parcial: a solicitação volta para atendimento quando todos os itens estiverem disponíveis.</p>
        </fieldset>
        {salvando && <p role="status">Salvando atualização... Aguarde a resposta.</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onFechar} disabled={salvando}>Cancelar</Button>
          <Button onClick={() => onConfirmar(codigos, observacao)} disabled={salvando || codigos.length === 0}>
            {salvando ? "Salvando..." : "Aguardar estoque"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
