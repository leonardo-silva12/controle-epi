import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUiMutation } from "@/hooks/use-ui-mutation";
import { OperationFeedback } from "@/components/operation-feedback";
import { emailSendConfirmed, valeDecisionConfirmed } from "@/lib/ui-single-flight";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useSessao } from "@/hooks/use-sessao";
import { QueryState } from "@/components/query-state";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardQueryState, dadosFinanceiros } from "@/components/dashboard-query-state";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard SMS · Central de EPIs MCM" },
      { name: "description", content: "Indicadores de custo e periodicidade de EPI para SMS." },
      { property: "og:title", content: "Dashboard SMS · Central de EPIs MCM" },
      { property: "og:description", content: "Indicadores de custo e periodicidade de EPI para SMS." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

type Periodo = "MES_ATUAL" | "ULTIMOS_30_DIAS" | "ANO_ATUAL" | "TODO_PERIODO";

type ColaboradorRanking = { colaborador_id: string; colaborador: string; custo: number };

type DashboardData = {
  resumo: {
    custo_total: number;
    custo_antecipado: number;
    retiradas_total: number;
    retiradas_antecipadas: number;
    percentual_antecipadas: number;
    itens_sem_custo: number;
  };
  custo_por_obra: Array<{ obra_id: string; obra: string; custo: number }>;
  top_colaboradores: ColaboradorRanking[];
  custo_por_prazo: Array<{ categoria: string; custo: number }>;
  top_epis: Array<{
    codigo_item: string;
    epi: string;
    quantidade: number;
    custo_total: number;
    custo_antecipado: number;
  }>;
};

type DetalheColaborador = {
  resumo: {
    colaborador_id: string;
    colaborador: string;
    custo_total: number;
    retiradas_total: number;
    itens_total: number;
  };
  retiradas: Array<{
    retirada_id: string;
    data_retirada: string;
    obra: string;
    codigo_item: string | null;
    epi: string;
    quantidade: number;
    unidade: string | null;
    prazo_status: string | null;
    valor_total: number | null;
  }>;
};

type ComparativoFuncaoData = {
  resumo: {
    obra_id: string;
    obra: string;
    funcao: string;
    colaboradores_total: number;
    custo_total_funcao: number;
    mediana_custo: number;
    custo_mes_ativo_disponivel: boolean;
  };
  colaboradores: Array<{
    colaborador_id: string;
    colaborador: string;
    custo_total: number;
    custo_antecipado: number;
    retiradas_total: number;
    retiradas_antecipadas: number;
    percentual_antecipadas: number;
    itens_com_custo: number;
    itens_sem_custo: number;
    diferenca_mediana: number;
  }>;
  epis: Array<{
    colaborador_id: string;
    codigo_item: string;
    epi: string;
    quantidade: number;
    custo_total: number;
    custo_antecipado: number;
  }>;
  motivos_antecipacao: Array<{
    colaborador_id: string;
    motivo: string;
    itens_antecipados: number;
    custo_antecipado: number;
  }>;
};

type ValeDescontoItem = {
  id: string;
  codigo_item: string;
  descricao_item: string;
  ca: string | null;
  quantidade: number;
  unidade: string;
  valor_unitario: number | null;
  valor_total: number | null;
  moeda: string;
  valor_fonte: string | null;
};

type ValeDescontoDashboard = {
  id: string;
  numero: number;
  status: string;
  solicitacao_id: string;
  retirada_id: string | null;
  obra_id: string;
  obra: string;
  colaborador_id: string;
  colaborador: string;
  re: string;
  funcao: string | null;
  criado_em: string;
  data_retirada: string | null;
  valor_total: number;
  possui_item_sem_valor: boolean;
  ciencia_colaborador_em: string | null;
  ciencia_metodo: string | null;
  almoxarife: string | null;
  decisao: string | null;
  decisao_observacao: string | null;
  decisao_em: string | null;
  gestor: string | null;
  encaminhamento: {
    id: string;
    administrativo_nome: string | null;
    administrativo_email: string | null;
    status: "PENDENTE_ENVIO" | "ENVIADO" | "ERRO" | "SEM_DESTINATARIO";
    criado_em: string;
    enviado_em: string | null;
    erro: string | null;
  } | null;
  itens: ValeDescontoItem[];
};

type ValesDescontoDashboardData = {
  resumo: {
    aguardando_decisao: number;
    aguardando_valor: number;
    em_fluxo: number;
    abonados: number;
    nao_abonados: number;
    encaminhamentos_pendentes: number;
    encaminhamentos_sem_destinatario: number;
  };
  vales: ValeDescontoDashboard[];
};

const valesVazio: ValesDescontoDashboardData = {
  resumo: {
    aguardando_decisao: 0,
    aguardando_valor: 0,
    em_fluxo: 0,
    abonados: 0,
    nao_abonados: 0,
    encaminhamentos_pendentes: 0,
    encaminhamentos_sem_destinatario: 0,
  },
  vales: [],
};

const vazio: DashboardData = {
  resumo: {
    custo_total: 0,
    custo_antecipado: 0,
    retiradas_total: 0,
    retiradas_antecipadas: 0,
    percentual_antecipadas: 0,
    itens_sem_custo: 0,
  },
  custo_por_obra: [],
  top_colaboradores: [],
  custo_por_prazo: [],
  top_epis: [],
};

const detalheVazio: DetalheColaborador = {
  resumo: {
    colaborador_id: "",
    colaborador: "",
    custo_total: 0,
    retiradas_total: 0,
    itens_total: 0,
  },
  retiradas: [],
};

const comparativoVazio: ComparativoFuncaoData = {
  resumo: {
    obra_id: "",
    obra: "",
    funcao: "",
    colaboradores_total: 0,
    custo_total_funcao: 0,
    mediana_custo: 0,
    custo_mes_ativo_disponivel: false,
  },
  colaboradores: [],
  epis: [],
  motivos_antecipacao: [],
};

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const moedaCompacta = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

function limitesPeriodo(periodo: Periodo) {
  const agora = new Date();
  const fim = new Date(agora);
  fim.setDate(fim.getDate() + 1);
  fim.setHours(0, 0, 0, 0);

  let inicio: Date;
  switch (periodo) {
    case "MES_ATUAL":
      inicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
      break;
    case "ULTIMOS_30_DIAS":
      inicio = new Date(agora);
      inicio.setDate(inicio.getDate() - 29);
      inicio.setHours(0, 0, 0, 0);
      break;
    case "ANO_ATUAL":
      inicio = new Date(agora.getFullYear(), 0, 1);
      break;
    case "TODO_PERIODO":
      inicio = new Date(2000, 0, 1);
      break;
  }

  return { inicio: inicio.toISOString(), fim: fim.toISOString() };
}

function corPrazo(categoria: string) {
  if (categoria === "Antecipado") return "var(--destructive)";
  if (categoria === "Dentro da regra") return "var(--success)";
  return "var(--muted-foreground)";
}

function rotuloPrazo(status: string | null) {
  if (status === "ANTECIPADA") return "Antecipada";
  if (status === "SEM_REGRA" || !status) return "Sem regra";
  if (status === "PRIMEIRA_RETIRADA") return "Primeira retirada";
  return "Dentro da regra";
}

function classePrazo(status: string | null) {
  if (status === "ANTECIPADA") return "bg-destructive/10 text-destructive";
  if (status === "SEM_REGRA" || !status) return "bg-muted text-muted-foreground";
  if (status === "PRIMEIRA_RETIRADA") return "bg-primary/10 text-primary";
  return "bg-success/10 text-success";
}

function rotuloPeriodo(periodo: Periodo) {
  if (periodo === "MES_ATUAL") return "Mês atual";
  if (periodo === "ULTIMOS_30_DIAS") return "Últimos 30 dias";
  if (periodo === "ANO_ATUAL") return "Ano atual";
  return "Todo o período";
}

function rotuloMotivo(motivo: string) {
  const rotulos: Record<string, string> = {
    PRIMEIRA_ENTREGA: "Primeira entrega",
    DESGASTE_NATURAL: "Desgaste natural",
    DANIFICADO: "Danificado",
    PERDA: "Perda",
    CONTAMINACAO: "Contaminação",
    TROCA_FUNCAO_ATIVIDADE: "Troca de função/atividade",
    OUTRO: "Outro",
    SEM_MOTIVO: "Sem motivo informado",
  };
  return rotulos[motivo] ?? motivo;
}

function diferencaMoeda(valor: number) {
  if (Math.abs(valor) < 0.005) return moeda.format(0);
  return `${valor > 0 ? "+" : "−"} ${moeda.format(Math.abs(valor))}`;
}

function nomeCurtoComparativo(nome: string) {
  const limpo = nome.replace(/^\[TESTE\]\s*/i, "").trim();
  const partes = limpo.split(/\s+/).filter(Boolean);
  return partes.slice(0, 2).join(" ") || nome;
}

function rotuloStatusValeDesconto(status: string) {
  const rotulos: Record<string, string> = {
    AGUARDANDO_ENTREGA: "Aguardando entrega",
    AGUARDANDO_CIENCIA: "Aguardando ciência do colaborador",
    AGUARDANDO_VALOR: "Aguardando valor do SIGOB",
    AGUARDANDO_DECISAO: "Aguardando decisão",
    ABONADO: "Abonado",
    NAO_ABONADO: "Não abonado",
  };
  return rotulos[status] ?? status;
}

function classeStatusValeDesconto(status: string) {
  if (status === "ABONADO") return "bg-success/10 text-success";
  if (status === "NAO_ABONADO") return "bg-destructive/10 text-destructive";
  if (status === "AGUARDANDO_DECISAO") return "bg-amber-100 text-amber-900";
  return "bg-muted text-muted-foreground";
}

function rotuloEncaminhamentoAdministrativo(status: string | undefined) {
  switch (status) {
    case "PENDENTE_ENVIO": return "Pendente de envio";
    case "ENVIADO": return "E-mail enviado";
    case "ERRO": return "Falha no envio";
    case "SEM_DESTINATARIO": return "Sem destinatário no Apdata";
    default: return "Não preparado";
  }
}

function Dashboard() {
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const queryClient = useQueryClient();
  const [periodo, setPeriodo] = useState<Periodo>("MES_ATUAL");
  const [obraId, setObraId] = useState("TODAS");
  const [colaboradorSelecionado, setColaboradorSelecionado] = useState<ColaboradorRanking | null>(null);
  const [comparativoAberto, setComparativoAberto] = useState(false);
  const [comparativoObraId, setComparativoObraId] = useState("");
  const [comparativoFuncao, setComparativoFuncao] = useState("");
  const [comparativoA, setComparativoA] = useState("");
  const [comparativoB, setComparativoB] = useState("");
  const [valesAbertos, setValesAbertos] = useState(false);
  const limites = useMemo(() => limitesPeriodo(periodo), [periodo]);
  const podeVerDashboard = sessao?.perfil === "QSMS_ADMIN" || sessao?.perfil === "GESTOR_OBRA";
  const ehGestor = sessao?.perfil === "GESTOR_OBRA";

  const obrasQuery = useQuery({
    queryKey: ["dashboard-sms-obras"],
    enabled: podeVerDashboard,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("listar_obras_dashboard_custos");
      if (error) throw error;
      return data ?? [];
    },
  });

  const valesQuery = useQuery({
    queryKey: ["dashboard-vales-desconto", obraId],
    enabled: podeVerDashboard,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("listar_vales_desconto_dashboard", {
        ...(obraId !== "TODAS" ? { _obra_id: obraId } : {}),
      });
      if (error) throw error;
      return (data ?? valesVazio) as unknown as ValesDescontoDashboardData;
    },
  });

  const enviarValeEmail = useUiMutation({
    mutationFn: async (valeId: string) => {
      const { data, error } = await supabase.functions.invoke("enviar-vale-desconto", {
        body: { vale_id: valeId, acao: "enviar" },
      });
      if (error) {
        const mensagem = (data as { erro?: string } | null)?.erro ?? error.message;
        throw new Error(mensagem);
      }
      if ((data as { erro?: string } | null)?.erro) throw new Error((data as { erro: string }).erro);
      return data as { status?: string; destinatario?: string; ja_enviado?: boolean } | null;
    },
    onSuccess: async (resultado) => {
      if (emailSendConfirmed(resultado)) toast.success(resultado?.ja_enviado ? "Este Vale já possui registro de envio." : "Resposta de envio recebida. A entrega na caixa do destinatário não foi confirmada.");
      else toast.warning("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.");
      await queryClient.invalidateQueries({ queryKey: ["dashboard-vales-desconto"] });
    },
    onError: async (erro) => {
      toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.");
      await queryClient.invalidateQueries({ queryKey: ["dashboard-vales-desconto"] });
    },
  });

  const abrirValePdf = useMutation({
    mutationFn: async ({ valeId, janela }: { valeId: string; janela: Window | null }) => {
      const { data, error } = await supabase.functions.invoke("enviar-vale-desconto", {
        body: { vale_id: valeId, acao: "pdf" },
      });
      if (error) {
        const mensagem = (data as { erro?: string } | null)?.erro ?? error.message;
        throw Object.assign(new Error(mensagem), { janela });
      }
      const url = (data as { url?: string } | null)?.url;
      if (!url) throw Object.assign(new Error("Link temporário do PDF não foi gerado."), { janela });
      return { url, janela };
    },
    onSuccess: ({ url, janela }) => {
      if (janela) janela.location.href = url;
      else window.location.href = url;
    },
    onError: (erro) => {
      const comJanela = erro as Error & { janela?: Window | null };
      comJanela.janela?.close();
      toast.error(comJanela.message || "Não foi possível abrir o PDF do Vale.");
    },
  });

  const decidirVale = useUiMutation({
    mutationFn: async ({ valeId, decisao, observacao }: { valeId: string; decisao: "ABONAR" | "NAO_ABONAR"; observacao: string }) => {
      const { data, error } = await supabase.rpc("decidir_vale_desconto", {
        _vale_id: valeId,
        _decisao: decisao,
        ...(observacao.trim() ? { _observacao: observacao.trim() } : {}),
      });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    onSuccess: async (resultado, variaveis) => {
      if (!valeDecisionConfirmed(resultado, variaveis.valeId, variaveis.decisao)) {
        toast.warning("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.");
      } else if (variaveis.decisao === "ABONAR") {
        toast.success("Vale Desconto abonado.");
      } else {
        toast.success("Não abono registrado. Enviando o Vale ao administrativo...");
        enviarValeEmail.mutate(variaveis.valeId);
      }
      await queryClient.invalidateQueries({ queryKey: ["dashboard-vales-desconto"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const funcoesQuery = useQuery({
    queryKey: ["dashboard-sms-funcoes", comparativoObraId],
    enabled: podeVerDashboard && comparativoAberto && Boolean(comparativoObraId),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("listar_funcoes_dashboard_custos", { _obra_id: comparativoObraId });
      if (error) throw error;
      return data ?? [];
    },
  });

  const obras = dadosFinanceiros(obrasQuery);
  const funcoesComparativoBase = dadosFinanceiros(funcoesQuery);
  const funcoesComparativo = useMemo(() => {
    return (funcoesComparativoBase ?? [])
      .map((item) => item.funcao?.trim())
      .filter((item): item is string => Boolean(item))
      .sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [funcoesComparativoBase]);

  const comparativoQuery = useQuery({
    queryKey: [
      "dashboard-sms-comparativo-funcao",
      comparativoObraId,
      comparativoFuncao,
      periodo,
      limites.inicio,
      limites.fim,
    ],
    enabled:
      podeVerDashboard &&
      comparativoAberto &&
      Boolean(comparativoObraId) &&
      Boolean(comparativoFuncao),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("obter_dashboard_sms_comparativo_funcao", {
        _obra_id: comparativoObraId,
        _funcao: comparativoFuncao,
        _inicio: limites.inicio,
        _fim: limites.fim,
      });
      if (error) throw error;
      return (data ?? comparativoVazio) as unknown as ComparativoFuncaoData;
    },
  });

  const custosQuery = useQuery({
    queryKey: ["dashboard-sms-custos", periodo, obraId, limites.inicio, limites.fim],
    enabled: podeVerDashboard,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("obter_dashboard_sms_custos", {
        _inicio: limites.inicio,
        _fim: limites.fim,
        ...(obraId !== "TODAS" ? { _obra_id: obraId } : {}),
      });
      if (error) throw error;
      return (data ?? vazio) as unknown as DashboardData;
    },
  });

  const detalheQuery = useQuery({
    queryKey: [
      "dashboard-sms-colaborador",
      colaboradorSelecionado?.colaborador_id,
      periodo,
      obraId,
      limites.inicio,
      limites.fim,
    ],
    enabled: podeVerDashboard && Boolean(colaboradorSelecionado?.colaborador_id),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("obter_dashboard_sms_colaborador", {
        _colaborador_id: colaboradorSelecionado!.colaborador_id,
        _inicio: limites.inicio,
        _fim: limites.fim,
        ...(obraId !== "TODAS" ? { _obra_id: obraId } : {}),
      });
      if (error) throw error;
      return (data ?? detalheVazio) as unknown as DetalheColaborador;
    },
  });

  const comparativoData = dadosFinanceiros(comparativoQuery);
  const detalheColaborador = dadosFinanceiros(detalheQuery);

  useEffect(() => {
    if (!ehGestor || obraId !== "TODAS" || !obras || obras.length !== 1) return;
    setObraId(obras[0]!.id);
  }, [ehGestor, obraId, obras]);

  useEffect(() => {
    if (!comparativoAberto) return;
    if (!comparativoObraId && obraId !== "TODAS") setComparativoObraId(obraId);
  }, [comparativoAberto, comparativoObraId, obraId]);

  useEffect(() => {
    const colaboradores = comparativoData?.colaboradores ?? [];
    const ids = colaboradores.map((item) => item.colaborador_id);
    const proximoA = ids.includes(comparativoA) ? comparativoA : (ids[0] ?? "");
    const proximoB = ids.includes(comparativoB) && comparativoB !== proximoA
      ? comparativoB
      : (ids.find((id) => id !== proximoA) ?? "");
    if (proximoA !== comparativoA) setComparativoA(proximoA);
    if (proximoB !== comparativoB) setComparativoB(proximoB);
  }, [comparativoData, comparativoA, comparativoB]);

  if (carregandoSessao) return null;
  if (sessao?.perfil === "TST" || sessao?.perfil === "ALMOXARIFE") return <Navigate to="/solicitacoes" replace />;
  if (!sessao || !podeVerDashboard) return <Navigate to="/" replace />;

  const dashboard = dadosFinanceiros(custosQuery) ?? vazio;
  const resumo = dashboard.resumo;
  const valesDesconto = dadosFinanceiros(valesQuery) ?? valesVazio;
  const totalValesVisiveis = valesDesconto.resumo.aguardando_decisao + valesDesconto.resumo.aguardando_valor + valesDesconto.resumo.em_fluxo + valesDesconto.resumo.abonados + valesDesconto.resumo.nao_abonados;
  const custoPrazo = dashboard.custo_por_prazo.filter((item) => Number(item.custo) > 0);

  const cards = [
    { rotulo: "Custo total", valor: moeda.format(Number(resumo.custo_total || 0)) },
    { rotulo: "Custo antecipado", valor: moeda.format(Number(resumo.custo_antecipado || 0)) },
    {
      rotulo: "Retiradas antecipadas",
      valor: `${Number(resumo.retiradas_antecipadas || 0).toLocaleString("pt-BR")} · ${Number(resumo.percentual_antecipadas || 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`,
    },
    { rotulo: "Retiradas realizadas", valor: Number(resumo.retiradas_total || 0).toLocaleString("pt-BR") },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{ehGestor ? "Dashboard da Obra" : "Dashboard SMS"}</h1>
          <p className="text-sm text-muted-foreground">{ehGestor ? "Custos de EPI e comportamento das retiradas das obras sob sua gestão." : "Custos de EPI e comportamento das retiradas."}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="min-w-48">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Período</p>
              <Select value={periodo} onValueChange={(valor) => setPeriodo(valor as Periodo)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MES_ATUAL">Mês atual</SelectItem>
                  <SelectItem value="ULTIMOS_30_DIAS">Últimos 30 dias</SelectItem>
                  <SelectItem value="ANO_ATUAL">Ano atual</SelectItem>
                  <SelectItem value="TODO_PERIODO">Todo o período</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-56">
              <p className="mb-1 text-xs font-medium text-muted-foreground">Obra</p>
              <Select value={obraId} onValueChange={setObraId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODAS">{ehGestor ? "Todas as minhas obras" : "Todas as obras"}</SelectItem>
                  {(obras ?? []).map((obra) => <SelectItem key={obra.id} value={obra.id}>{obra.nome}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (obraId !== "TODAS") setComparativoObraId(obraId);
              setComparativoAberto(true);
            }}
          >
            Comparar mesma função
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground break-words">
        {rotuloPeriodo(periodo)} · {obraId === "TODAS" ? (ehGestor ? "Todas as minhas obras" : "Todas as obras") : (obras?.find((obra) => obra.id === obraId)?.nome ?? "Obra selecionada")} · Moeda: BRL
      </p>
      {obrasQuery.status !== "success" && <QueryState query={obrasQuery} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.rotulo} className="rounded-xl border bg-card p-5 shadow-panel">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{card.rotulo}</p>
            {custosQuery.status === "pending" ? <Skeleton aria-label="Carregando indicador" className="mt-3 h-8 w-full motion-reduce:animate-none" /> :
              <p className="mt-3 break-words text-2xl font-semibold text-foreground">{custosQuery.isSuccess ? card.valor : "Indisponível"}</p>}
          </div>
        ))}
      </div>

      {!custosQuery.isSuccess && <DashboardQueryState query={custosQuery} />}
      {custosQuery.isSuccess && Number(resumo.retiradas_total) === 0 && <p role="status" className="text-sm text-muted-foreground">Nenhuma movimentação encontrada para o período selecionado.</p>}

      {(ehGestor || totalValesVisiveis > 0 || !valesQuery.isSuccess) && (
        <section className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-panel sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Vales de desconto por perda</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {ehGestor ? "Avalie os registros de perda das obras sob sua gestão." : "Acompanhe os Vales de Desconto gerados por solicitações com motivo Perda."}
              <span className="block text-xs">As pendências seguem o filtro de obra, mas não o filtro de período do Dashboard.</span>
            </p>
            {!valesQuery.isSuccess ? <DashboardQueryState query={valesQuery} /> : <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-amber-100 px-2.5 py-1 font-medium text-amber-900">{valesDesconto.resumo.aguardando_decisao} aguardando decisão</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{valesDesconto.resumo.aguardando_valor} aguardando valor SIGOB</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{valesDesconto.resumo.em_fluxo} em fluxo</span>
            </div>}
          </div>
          <Button type="button" variant={valesDesconto.resumo.aguardando_decisao > 0 ? "default" : "outline"} onClick={() => setValesAbertos(true)}>
            {ehGestor ? "Gerenciar vales" : "Consultar vales"}
          </Button>
        </section>
      )}

      {custosQuery.isSuccess && resumo.itens_sem_custo > 0 && (
        <p className="text-xs text-muted-foreground">
          {resumo.itens_sem_custo.toLocaleString("pt-BR")} item(ns) do período ainda estão sem valor financeiro recebido do SIGOB. Os custos exibidos consideram somente os valores disponíveis e não representam o custo completo das movimentações.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-panel">
          <div className="mb-4">
            <h2 className="font-semibold text-foreground">Custo por obra</h2>
            <p className="text-xs text-muted-foreground">Valor das retiradas concluídas no período.</p>
          </div>
          {!custosQuery.isSuccess || dashboard.custo_por_obra.length === 0 ? (
            <DashboardQueryState query={custosQuery} empty emptyMessage={Number(resumo.retiradas_total) === 0 ? "Nenhuma movimentação encontrada para o período selecionado." : "Sem valores financeiros disponíveis neste recorte."} />
          ) : (
            <div style={{ height: Math.max(250, dashboard.custo_por_obra.length * 46) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.custo_por_obra} layout="vertical" margin={{ left: 8, right: 105 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={(valor) => moedaCompacta.format(Number(valor))} fontSize={11} />
                  <YAxis type="category" dataKey="obra" width={150} fontSize={11} />
                  <Tooltip formatter={(valor) => moeda.format(Number(valor))} />
                  <Bar dataKey="custo" fill="var(--primary)" radius={[0, 5, 5, 0]}>
                    <LabelList
                      dataKey="custo"
                      position="right"
                      formatter={(valor: unknown) => moeda.format(Number(valor))}
                      className="fill-foreground text-[11px] font-medium"
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-card p-5 shadow-panel">
          <div className="mb-4">
            <h2 className="font-semibold text-foreground">Top colaboradores por custo</h2>
            <p className="text-xs text-muted-foreground">Clique em uma barra para ver as retiradas do colaborador no período.</p>
          </div>
          {!custosQuery.isSuccess || dashboard.top_colaboradores.length === 0 ? (
            <DashboardQueryState query={custosQuery} empty emptyMessage={Number(resumo.retiradas_total) === 0 ? "Nenhuma movimentação encontrada para o período selecionado." : "Sem valores financeiros disponíveis neste recorte."} />
          ) : (
            <div style={{ height: Math.max(250, dashboard.top_colaboradores.length * 46) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.top_colaboradores} layout="vertical" margin={{ left: 8, right: 105 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={(valor) => moedaCompacta.format(Number(valor))} fontSize={11} />
                  <YAxis type="category" dataKey="colaborador" width={150} fontSize={11} />
                  <Tooltip formatter={(valor) => moeda.format(Number(valor))} />
                  <Bar
                    dataKey="custo"
                    fill="var(--primary)"
                    radius={[0, 5, 5, 0]}
                    className="cursor-pointer"
                    onClick={(entrada) => {
                      const item = entrada?.payload as ColaboradorRanking | undefined;
                      if (item?.colaborador_id) setColaboradorSelecionado(item);
                    }}
                  >
                    <LabelList
                      dataKey="custo"
                      position="right"
                      formatter={(valor: unknown) => moeda.format(Number(valor))}
                      className="fill-foreground text-[11px] font-medium"
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <div className="mb-4">
          <h2 className="font-semibold text-foreground">Custo por situação de prazo</h2>
          <p className="text-xs text-muted-foreground">Quanto do custo ocorreu dentro da regra, antecipadamente ou sem regra cadastrada.</p>
        </div>
        {!custosQuery.isSuccess || custoPrazo.length === 0 ? (
          <DashboardQueryState query={custosQuery} empty emptyMessage={Number(resumo.retiradas_total) === 0 ? "Nenhuma movimentação encontrada para o período selecionado." : "Sem custo positivo para distribuir por prazo neste recorte."} />
        ) : (
          <div className="grid items-center gap-6 md:grid-cols-[320px_1fr]">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={custoPrazo} dataKey="custo" nameKey="categoria" innerRadius={58} outerRadius={92} paddingAngle={2}>
                    {custoPrazo.map((item) => <Cell key={item.categoria} fill={corPrazo(item.categoria)} />)}
                  </Pie>
                  <Tooltip formatter={(valor) => moeda.format(Number(valor))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {custoPrazo.map((item) => (
                <div key={item.categoria} className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: corPrazo(item.categoria) }} />
                    <span className="text-sm text-foreground">{item.categoria}</span>
                  </div>
                  <span className="font-medium text-foreground">{moeda.format(Number(item.custo))}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card shadow-panel">
        <div className="p-5">
          <h2 className="font-semibold text-foreground">EPIs com maior custo</h2>
          <p className="text-xs text-muted-foreground">Top 10 por custo total no período selecionado.</p>
        </div>
        <div className="overflow-x-auto border-t">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3">EPI</th>
                <th className="px-5 py-3 text-right">Qtd.</th>
                <th className="px-5 py-3 text-right">Custo total</th>
                <th className="px-5 py-3 text-right">Custo antecipado</th>
              </tr>
            </thead>
            <tbody>
              {!custosQuery.isSuccess || dashboard.top_epis.length === 0 ? (
                <tr><td colSpan={4}><DashboardQueryState query={custosQuery} empty emptyMessage={Number(resumo.retiradas_total) === 0 ? "Nenhuma movimentação encontrada para o período selecionado." : "Sem valores financeiros disponíveis neste recorte."} /></td></tr>
              ) : dashboard.top_epis.map((item) => (
                <tr key={`${item.codigo_item}-${item.epi}`} className="border-t">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{item.epi}</p>
                    <p className="text-xs text-muted-foreground">Código {item.codigo_item}</p>
                  </td>
                  <td className="px-5 py-3 text-right">{Number(item.quantidade).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}</td>
                  <td className="px-5 py-3 text-right font-medium">{moeda.format(Number(item.custo_total))}</td>
                  <td className="px-5 py-3 text-right">{moeda.format(Number(item.custo_antecipado))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">Fonte dos custos: valores recebidos do SIGOB, sem confirmação de sincronização atual. SMS visualiza todas as obras; Gestor - Obra visualiza somente as obras autorizadas.</p>

      <OperationFeedback operation={decidirVale} pending="Registrando decisão..." />
<OperationFeedback operation={enviarValeEmail} pending="Enviando Vale..." />
      <ValesDescontoDialog
        aberto={valesAbertos}
        onAberto={(aberto) => { if (!decidirVale.isDispatching() && !enviarValeEmail.isDispatching()) setValesAbertos(aberto); }}
        dados={valesDesconto}
        query={valesQuery}
        podeDecidir={ehGestor}
        decidindo={decidirVale.isPending}
        onDecidir={(valeId, decisao, observacao) => decidirVale.mutate({ valeId, decisao, observacao })}
        onEnviar={(valeId) => enviarValeEmail.mutate(valeId)}
        enviando={enviarValeEmail.isPending}
        onAbrirPdf={(valeId) => abrirValePdf.mutate({ valeId, janela: window.open("", "_blank") })}
        abrindoPdf={abrirValePdf.isPending}
      />

      <Dialog open={Boolean(colaboradorSelecionado)} onOpenChange={(aberto) => !aberto && setColaboradorSelecionado(null)}>
        <DialogContent className="flex max-h-[88vh] max-w-5xl flex-col overflow-hidden p-0">
          <DialogHeader className="shrink-0 border-b p-6 pb-4">
            <DialogTitle>{colaboradorSelecionado?.colaborador ?? "Retiradas do colaborador"}</DialogTitle>
            <DialogDescription>
              Retiradas concluídas no mesmo período e obra selecionados no Dashboard.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            <p className="pt-4 text-xs text-muted-foreground">{rotuloPeriodo(periodo)} · {obraId === "TODAS" ? (ehGestor ? "Todas as minhas obras" : "Todas as obras") : (obras?.find((obra) => obra.id === obraId)?.nome ?? "Obra selecionada")} · BRL</p>
            {!detalheQuery.isSuccess || !detalheColaborador ? <DashboardQueryState query={detalheQuery} /> : <DetalheColaboradorTabela detalhe={detalheColaborador} />}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={comparativoAberto} onOpenChange={setComparativoAberto}>
        <DialogContent className="flex max-h-[92vh] max-w-6xl flex-col overflow-hidden p-0">
          <DialogHeader className="shrink-0 border-b p-6 pb-4">
            <DialogTitle>Comparativo por função</DialogTitle>
            <DialogDescription>
              Compare colaboradores da mesma função e obra em {rotuloPeriodo(periodo).toLowerCase()}.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            <div className="grid gap-3 py-5 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Obra</p>
                <Select
                  value={comparativoObraId}
                  onValueChange={(valor) => {
                    setComparativoObraId(valor);
                    setComparativoFuncao("");
                    setComparativoA("");
                    setComparativoB("");
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Selecione a obra" /></SelectTrigger>
                  <SelectContent>
                    {(obras ?? []).map((obra) => <SelectItem key={obra.id} value={obra.id}>{obra.nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">Função</p>
                <Select
                  value={comparativoFuncao}
                  disabled={!comparativoObraId || funcoesComparativo.length === 0}
                  onValueChange={(valor) => {
                    setComparativoFuncao(valor);
                    setComparativoA("");
                    setComparativoB("");
                  }}
                >
                  <SelectTrigger><SelectValue placeholder={comparativoObraId ? "Selecione a função" : "Selecione a obra primeiro"} /></SelectTrigger>
                  <SelectContent>
                    {funcoesComparativo.map((funcao) => <SelectItem key={funcao} value={funcao}>{funcao}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {obrasQuery.status !== "success" && <QueryState query={obrasQuery} />}
            {comparativoObraId && (!funcoesQuery.isSuccess || funcoesComparativo.length === 0) && <DashboardQueryState query={funcoesQuery} empty emptyMessage="Nenhuma função encontrada para a obra selecionada." />}
            <p className="text-xs text-muted-foreground">{rotuloPeriodo(periodo)} · {obras?.find((obra) => obra.id === comparativoObraId)?.nome ?? "Obra não selecionada"} · BRL</p>
            {!comparativoObraId || !comparativoFuncao ? (
              <div className="flex min-h-52 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                Selecione uma obra e uma função para comparar os colaboradores.
              </div>
            ) : !comparativoQuery.isSuccess || !comparativoData ? (
              <DashboardQueryState query={comparativoQuery} />
            ) : (
              <ComparativoFuncao
                dados={comparativoData}
                colaboradorAId={comparativoA}
                colaboradorBId={comparativoB}
                onColaboradorA={setComparativoA}
                onColaboradorB={setComparativoB}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ValesDescontoDialog({
  aberto,
  onAberto,
  dados,
  query,
  podeDecidir,
  decidindo,
  onDecidir,
  onEnviar,
  enviando,
  onAbrirPdf,
  abrindoPdf,
}: {
  aberto: boolean;
  onAberto: (aberto: boolean) => void;
  dados: ValesDescontoDashboardData;
  query: Parameters<typeof dadosFinanceiros>[0] & React.ComponentProps<typeof QueryState>["query"];
  podeDecidir: boolean;
  decidindo: boolean;
  onDecidir: (valeId: string, decisao: "ABONAR" | "NAO_ABONAR", observacao: string) => void;
  onEnviar: (valeId: string) => void;
  enviando: boolean;
  onAbrirPdf: (valeId: string) => void;
  abrindoPdf: boolean;
}) {
  const [aba, setAba] = useState<"PENDENTES" | "HISTORICO">("PENDENTES");
  const [selecionadoId, setSelecionadoId] = useState("");
  const [observacao, setObservacao] = useState("");
  const processando = decidindo || enviando;

  const pendentes = useMemo(
    () => dados.vales.filter((vale) => !["ABONADO", "NAO_ABONADO"].includes(vale.status)),
    [dados.vales],
  );
  const historico = useMemo(
    () => dados.vales.filter((vale) => ["ABONADO", "NAO_ABONADO"].includes(vale.status)),
    [dados.vales],
  );
  const lista = aba === "PENDENTES" ? pendentes : historico;
  const selecionado = dados.vales.find((vale) => vale.id === selecionadoId) ?? lista[0] ?? null;

  useEffect(() => {
    if (!aberto) return;
    if (lista.length === 0) {
      setSelecionadoId("");
      return;
    }
    if (!lista.some((vale) => vale.id === selecionadoId)) setSelecionadoId(lista[0]!.id);
  }, [aberto, aba, lista, selecionadoId]);

  useEffect(() => { setObservacao(""); }, [selecionado?.id]);

  return (
    <Dialog open={aberto} onOpenChange={(valor) => { if (!processando) onAberto(valor); }}>
      <DialogContent className="flex max-h-[92vh] max-w-6xl flex-col overflow-hidden p-0">
        <DialogHeader className="shrink-0 border-b p-6 pb-4">
          <DialogTitle>Vales de desconto</DialogTitle>
          <DialogDescription>
            Reposições por perda. Quando a Gestão decide não abonar, o Vale é encaminhado ao administrativo responsável pela obra.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {processando && <p role="status" className="mb-3 text-sm text-muted-foreground">{decidindo ? "Registrando decisão..." : "Enviando Vale..."} Aguarde a resposta.</p>}
          <div className="mb-5 flex gap-2">
            <Button type="button" size="sm" variant={aba === "PENDENTES" ? "default" : "outline"} disabled={processando} onClick={() => setAba("PENDENTES")}>Pendentes{query.status === "success" ? ` (${pendentes.length})` : ""}</Button>
            <Button type="button" size="sm" variant={aba === "HISTORICO" ? "default" : "outline"} disabled={processando} onClick={() => setAba("HISTORICO")}>Histórico{query.status === "success" ? ` (${historico.length})` : ""}</Button>
          </div>

          {query.status !== "success" ? (
            <DashboardQueryState query={query} />
          ) : lista.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">Nenhum Vale nesta situação.</div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[330px_1fr]">
              <div className="space-y-2">
                {lista.map((vale) => (
                  <button
                    key={vale.id}
                    type="button"
                    disabled={processando}
                    onClick={() => setSelecionadoId(vale.id)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${selecionado?.id === vale.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-foreground">VD-{String(vale.numero).padStart(6, "0")}</p>
                        <p className="mt-1 text-sm font-medium text-foreground">{vale.colaborador}</p>
                        <p className="text-xs text-muted-foreground">R.E. {vale.re} · {vale.obra}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-medium ${classeStatusValeDesconto(vale.status)}`}>{rotuloStatusValeDesconto(vale.status)}</span>
                    </div>
                  </button>
                ))}
              </div>

              {selecionado && (
                <div className="overflow-hidden rounded-xl border bg-background">
                  <div className="border-b bg-muted/30 p-5 text-center">
                    <p className="text-lg font-bold tracking-wide text-foreground">VALE DESCONTO</p>
                    <p className="mt-1 text-xs text-muted-foreground">VD-{String(selecionado.numero).padStart(6, "0")} · criado em {new Date(selecionado.criado_em).toLocaleString("pt-BR")}</p>
                  </div>

                  <div className="grid gap-x-6 gap-y-3 border-b p-5 text-sm sm:grid-cols-2">
                    <div><span className="text-xs uppercase text-muted-foreground">Funcionário</span><p className="font-medium">{selecionado.colaborador}</p></div>
                    <div><span className="text-xs uppercase text-muted-foreground">Chapa nº</span><p className="font-medium">Não informado</p></div>
                    <div><span className="text-xs uppercase text-muted-foreground">Função</span><p className="font-medium">{selecionado.funcao ?? "—"}</p></div>
                    <div><span className="text-xs uppercase text-muted-foreground">R.E.</span><p className="font-medium">{selecionado.re}</p></div>
                    <div><span className="text-xs uppercase text-muted-foreground">Obra</span><p className="font-medium">{selecionado.obra}</p></div>
                    <div><span className="text-xs uppercase text-muted-foreground">Local</span><p className="font-medium">Almoxarifado da obra</p></div>
                  </div>

                  <div className="overflow-x-auto border-b">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <tr><th className="px-4 py-3">Quantidade</th><th className="px-4 py-3">Material</th><th className="px-4 py-3">CA</th><th className="px-4 py-3 text-right">Valor</th></tr>
                      </thead>
                      <tbody>
                        {selecionado.itens.map((item) => (
                          <tr key={item.id} className="border-t">
                            <td className="px-4 py-3">{Number(item.quantidade).toLocaleString("pt-BR", { maximumFractionDigits: 3 })} {item.unidade}</td>
                            <td className="px-4 py-3"><p className="font-medium">{item.descricao_item}</p><p className="text-xs text-muted-foreground">Código {item.codigo_item}</p></td>
                            <td className="px-4 py-3">{item.ca ?? "Não informado"}</td>
                            <td className="px-4 py-3 text-right font-medium">{item.valor_total == null ? "Aguardando SIGOB" : moeda.format(Number(item.valor_total))}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t bg-muted/20"><td colSpan={3} className="px-4 py-3 text-right font-medium">Total</td><td className="px-4 py-3 text-right text-base font-semibold">{selecionado.possui_item_sem_valor ? "—" : moeda.format(Number(selecionado.valor_total))}</td></tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="grid gap-4 border-b p-5 text-sm sm:grid-cols-2">
                    <div className="rounded-lg border p-3"><p className="text-xs uppercase text-muted-foreground">Almoxarife</p><p className="mt-1 font-medium">{selecionado.almoxarife ?? "Aguardando atendimento"}</p>{selecionado.data_retirada && <p className="mt-1 text-xs text-muted-foreground">Retirada em {new Date(selecionado.data_retirada).toLocaleString("pt-BR")}</p>}</div>
                    <div className="rounded-lg border p-3"><p className="text-xs uppercase text-muted-foreground">Colaborador</p><p className="mt-1 font-medium">{selecionado.ciencia_colaborador_em ? "Ciência registrada por biometria" : "Ciência ainda não registrada"}</p>{selecionado.ciencia_colaborador_em && <p className="mt-1 text-xs text-muted-foreground">{new Date(selecionado.ciencia_colaborador_em).toLocaleString("pt-BR")}</p>}</div>
                  </div>

                  <div className="p-5">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div><p className="text-xs uppercase text-muted-foreground">Abonar</p><p className="mt-1 font-semibold text-foreground">{selecionado.decisao === "ABONAR" ? "SIM — Abonado" : selecionado.decisao === "NAO_ABONAR" ? "NÃO — Não abonado" : "Aguardando decisão"}</p></div>
                      <div className="text-right"><p className="text-xs uppercase text-muted-foreground">Gestão da Obra</p><p className="mt-1 font-medium">{selecionado.gestor ?? "—"}</p>{selecionado.decisao_em && <p className="text-xs text-muted-foreground">{new Date(selecionado.decisao_em).toLocaleString("pt-BR")}</p>}</div>
                    </div>

                    {selecionado.decisao_observacao && <div className="mb-4 rounded-lg bg-muted/40 p-3 text-sm"><strong>Observação da Gestão:</strong> {selecionado.decisao_observacao}</div>}

                    {selecionado.decisao === "NAO_ABONAR" && (
                      <div className="mb-4 rounded-lg border p-4 text-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-foreground">Encaminhamento ao Administrativo</p>
                            <p className="mt-1 text-xs text-muted-foreground">O destinatário é obtido automaticamente do Apdata conforme a Folha/obra.</p>
                          </div>
                          <span className={`rounded-full px-2 py-1 text-[11px] font-medium ${selecionado.encaminhamento?.status === "ENVIADO" ? "bg-success/10 text-success" : selecionado.encaminhamento?.status === "ERRO" || selecionado.encaminhamento?.status === "SEM_DESTINATARIO" ? "bg-destructive/10 text-destructive" : "bg-amber-100 text-amber-900"}`}>
                            {rotuloEncaminhamentoAdministrativo(selecionado.encaminhamento?.status)}
                          </span>
                        </div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div><p className="text-xs uppercase text-muted-foreground">Responsável administrativo</p><p className="mt-1 font-medium">{selecionado.encaminhamento?.administrativo_nome ?? "Não informado"}</p></div>
                          <div><p className="text-xs uppercase text-muted-foreground">E-mail</p><p className="mt-1 font-medium break-all">{selecionado.encaminhamento?.administrativo_email ?? "Não informado pelo Apdata"}</p></div>
                        </div>
                        {selecionado.encaminhamento?.enviado_em && <p className="mt-3 text-xs text-muted-foreground">Enviado em {new Date(selecionado.encaminhamento.enviado_em).toLocaleString("pt-BR")}.</p>}
                        {selecionado.encaminhamento?.erro && <p className="mt-3 rounded-md bg-destructive/10 p-2 text-xs text-destructive">Não foi possível concluir o envio ao administrativo.</p>}
                        {selecionado.encaminhamento?.status === "PENDENTE_ENVIO" && <p className="mt-3 text-xs text-muted-foreground">O Vale está pronto para envio ao administrativo responsável pela obra.</p>}
                        <div className="mt-4 flex flex-wrap justify-end gap-2">
                          {selecionado.encaminhamento && (
                            <Button type="button" variant="outline" size="sm" disabled={abrindoPdf} onClick={() => onAbrirPdf(selecionado.id)}>
                              {abrindoPdf ? "Gerando PDF..." : "Visualizar Vale PDF"}
                            </Button>
                          )}
                          {selecionado.encaminhamento && ["PENDENTE_ENVIO", "ERRO"].includes(selecionado.encaminhamento.status) && (
                            <Button type="button" size="sm" disabled={processando} onClick={() => onEnviar(selecionado.id)}>
                              {enviando ? "Enviando..." : selecionado.encaminhamento.status === "ERRO" ? "Reenviar e-mail" : "Enviar e-mail"}
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {selecionado.status === "AGUARDANDO_VALOR" && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">O recebimento já foi registrado, mas o Vale ainda aguarda o valor financeiro do SIGOB.</p>}
                    {selecionado.status === "AGUARDANDO_CIENCIA" && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">A entrega foi iniciada e ainda aguarda a ciência do colaborador vinculada à biometria do recebimento.</p>}
                    {selecionado.status === "AGUARDANDO_ENTREGA" && <p className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">O Vale foi criado na solicitação e será atualizado quando o Almoxarife iniciar a entrega.</p>}

                    {podeDecidir && selecionado.status === "AGUARDANDO_DECISAO" && (
                      <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50/50 p-4">
                        <div>
                          <p className="font-medium text-foreground">Decisão da Gestão da Obra</p>
                          <p className="mt-1 text-xs text-muted-foreground">Abonar encerra o Vale. Não abonar prepara e envia o documento ao administrativo responsável pela obra.</p>
                        </div>
                        <Textarea aria-label="Observação da Gestão" disabled={processando} value={observacao} onChange={(e) => setObservacao(e.target.value)} rows={3} placeholder="Observação da Gestão (opcional)" />
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button type="button" variant="outline" disabled={processando} onClick={() => onDecidir(selecionado.id, "ABONAR", observacao)}>{decidindo ? "Registrando decisão..." : "Abonar"}</Button>
                          <Button type="button" variant="destructive" disabled={processando} onClick={() => onDecidir(selecionado.id, "NAO_ABONAR", observacao)}>{decidindo ? "Registrando decisão..." : "Não abonar"}</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ComparativoFuncao({
  dados,
  colaboradorAId,
  colaboradorBId,
  onColaboradorA,
  onColaboradorB,
}: {
  dados: ComparativoFuncaoData;
  colaboradorAId: string;
  colaboradorBId: string;
  onColaboradorA: (id: string) => void;
  onColaboradorB: (id: string) => void;
}) {
  const colaboradorA = dados.colaboradores.find((item) => item.colaborador_id === colaboradorAId);
  const colaboradorB = dados.colaboradores.find((item) => item.colaborador_id === colaboradorBId);

  const comparativoEpis = useMemo(() => {
    if (!colaboradorA || !colaboradorB) return [];
    const mapa = new Map<string, { codigo_item: string; epi: string; custoA: number; custoB: number; qtdA: number; qtdB: number }>();
    for (const item of dados.epis) {
      if (item.colaborador_id !== colaboradorA.colaborador_id && item.colaborador_id !== colaboradorB.colaborador_id) continue;
      const chave = `${item.codigo_item}::${item.epi}`;
      const atual = mapa.get(chave) ?? { codigo_item: item.codigo_item, epi: item.epi, custoA: 0, custoB: 0, qtdA: 0, qtdB: 0 };
      if (item.colaborador_id === colaboradorA.colaborador_id) {
        atual.custoA += Number(item.custo_total || 0);
        atual.qtdA += Number(item.quantidade || 0);
      } else {
        atual.custoB += Number(item.custo_total || 0);
        atual.qtdB += Number(item.quantidade || 0);
      }
      mapa.set(chave, atual);
    }
    return Array.from(mapa.values())
      .map((item) => ({ ...item, diferenca: item.custoA - item.custoB }))
      .sort((a, b) => Math.abs(b.diferenca) - Math.abs(a.diferenca));
  }, [dados.epis, colaboradorA, colaboradorB]);

  const comparativoMotivos = useMemo(() => {
    if (!colaboradorA || !colaboradorB) return [];
    const mapa = new Map<string, { motivo: string; itensA: number; itensB: number; custoA: number; custoB: number }>();
    for (const item of dados.motivos_antecipacao) {
      if (item.colaborador_id !== colaboradorA.colaborador_id && item.colaborador_id !== colaboradorB.colaborador_id) continue;
      const atual = mapa.get(item.motivo) ?? { motivo: item.motivo, itensA: 0, itensB: 0, custoA: 0, custoB: 0 };
      if (item.colaborador_id === colaboradorA.colaborador_id) {
        atual.itensA += Number(item.itens_antecipados || 0);
        atual.custoA += Number(item.custo_antecipado || 0);
      } else {
        atual.itensB += Number(item.itens_antecipados || 0);
        atual.custoB += Number(item.custo_antecipado || 0);
      }
      mapa.set(item.motivo, atual);
    }
    return Array.from(mapa.values()).sort((a, b) => (b.itensA + b.itensB) - (a.itensA + a.itensB));
  }, [dados.motivos_antecipacao, colaboradorA, colaboradorB]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Colaboradores</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{Number(dados.resumo.colaboradores_total || 0).toLocaleString("pt-BR")}</p>
        </div>
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Custo da função</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{moeda.format(Number(dados.resumo.custo_total_funcao || 0))}</p>
        </div>
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Mediana por colaborador</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{moeda.format(Number(dados.resumo.mediana_custo || 0))}</p>
        </div>
      </div>

      {dados.colaboradores.some((item) => Number(item.itens_sem_custo) > 0) && <p role="status" className="text-sm text-muted-foreground">Há itens com custo pendente neste comparativo. Os valores disponíveis não representam o custo completo das movimentações.</p>}
      {dados.colaboradores.length > 0 && dados.colaboradores.every((item) => Number(item.retiradas_total) === 0) && <p role="status" className="text-sm text-muted-foreground">Nenhuma movimentação encontrada para o período selecionado.</p>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[880px] text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Colaborador</th>
              <th className="px-4 py-3 text-right">Custo total</th>
              <th className="px-4 py-3 text-right">Custo antecipado</th>
              <th className="px-4 py-3 text-right">Retiradas</th>
              <th className="px-4 py-3 text-right">% antecipadas</th>
              <th className="px-4 py-3 text-right">Dif. mediana</th>
            </tr>
          </thead>
          <tbody>
            {dados.colaboradores.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nenhum colaborador ativo encontrado nesta função e obra.</td></tr>
            ) : dados.colaboradores.map((item) => (
              <tr key={item.colaborador_id} className="border-t">
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{item.colaborador}</p>
                  {Number(item.itens_sem_custo || 0) > 0 && <p className="text-xs text-muted-foreground">{item.itens_sem_custo} item(ns) com custo pendente</p>}
                </td>
                <td className="px-4 py-3 text-right font-medium">{moeda.format(Number(item.custo_total || 0))}</td>
                <td className="px-4 py-3 text-right">{moeda.format(Number(item.custo_antecipado || 0))}</td>
                <td className="px-4 py-3 text-right">{Number(item.retiradas_total || 0).toLocaleString("pt-BR")}</td>
                <td className="px-4 py-3 text-right">{Number(item.percentual_antecipadas || 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</td>
                <td className="px-4 py-3 text-right">{diferencaMoeda(Number(item.diferenca_mediana || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Custo por mês ativo ainda não é exibido porque a Central não possui histórico confiável de início e fim do vínculo do colaborador na obra. Esse dado poderá ser incorporado quando vier do SIGOB.
      </p>

      {dados.colaboradores.length >= 2 && (
        <section className="space-y-4 rounded-xl border p-4">
          <div>
            <h3 className="font-semibold text-foreground">Comparar dois colaboradores</h3>
            <p className="text-xs text-muted-foreground">Veja quais EPIs e motivos explicam a diferença de custo.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select value={colaboradorAId} onValueChange={onColaboradorA}>
              <SelectTrigger><SelectValue placeholder="Colaborador A" /></SelectTrigger>
              <SelectContent>
                {dados.colaboradores.map((item) => <SelectItem key={item.colaborador_id} value={item.colaborador_id}>{item.colaborador}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={colaboradorBId} onValueChange={onColaboradorB}>
              <SelectTrigger><SelectValue placeholder="Colaborador B" /></SelectTrigger>
              <SelectContent>
                {dados.colaboradores.map((item) => <SelectItem key={item.colaborador_id} value={item.colaborador_id}>{item.colaborador}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {colaboradorA && colaboradorB && colaboradorA.colaborador_id !== colaboradorB.colaborador_id && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/30 p-4">
                  <p className="text-sm font-medium text-foreground">{colaboradorA.colaborador}</p>
                  <p className="mt-1 text-lg font-semibold text-foreground">{moeda.format(Number(colaboradorA.custo_total || 0))}</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-4">
                  <p className="text-sm font-medium text-foreground">{colaboradorB.colaborador}</p>
                  <p className="mt-1 text-lg font-semibold text-foreground">{moeda.format(Number(colaboradorB.custo_total || 0))}</p>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-foreground">EPIs responsáveis pela diferença</h4>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[760px] text-sm">
                    <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">EPI</th>
                        <th className="px-4 py-3 text-right">{colaboradorA.colaborador}</th>
                        <th className="px-4 py-3 text-right">{colaboradorB.colaborador}</th>
                        <th className="px-4 py-3 text-right">Diferença de custo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparativoEpis.length === 0 ? (
                        <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">Sem custos de EPI para comparar neste recorte.</td></tr>
                      ) : comparativoEpis.map((item) => (
                        <tr key={`${item.codigo_item}-${item.epi}`} className="border-t">
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">{item.epi}</p>
                            <p className="text-xs text-muted-foreground">Código {item.codigo_item} · Qtd. {item.qtdA.toLocaleString("pt-BR", { maximumFractionDigits: 3 })} × {item.qtdB.toLocaleString("pt-BR", { maximumFractionDigits: 3 })}</p>
                          </td>
                          <td className="px-4 py-3 text-right">{moeda.format(item.custoA)}</td>
                          <td className="px-4 py-3 text-right">{moeda.format(item.custoB)}</td>
                          <td className="px-4 py-3 text-right font-medium">{diferencaMoeda(item.diferenca)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-semibold text-foreground">Motivos das retiradas antecipadas</h4>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[760px] text-sm">
                    <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">Motivo</th>
                        <th className="px-4 py-3 text-right">Ocorrências — {nomeCurtoComparativo(colaboradorA.colaborador)}</th>
                        <th className="px-4 py-3 text-right">Custo — {nomeCurtoComparativo(colaboradorA.colaborador)}</th>
                        <th className="px-4 py-3 text-right">Ocorrências — {nomeCurtoComparativo(colaboradorB.colaborador)}</th>
                        <th className="px-4 py-3 text-right">Custo — {nomeCurtoComparativo(colaboradorB.colaborador)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparativoMotivos.length === 0 ? (
                        <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">Nenhuma retirada antecipada com motivo neste recorte.</td></tr>
                      ) : comparativoMotivos.map((item) => (
                        <tr key={item.motivo} className="border-t">
                          <td className="px-4 py-3 font-medium text-foreground">{rotuloMotivo(item.motivo)}</td>
                          <td className="px-4 py-3 text-right">{item.itensA.toLocaleString("pt-BR")}</td>
                          <td className="px-4 py-3 text-right">{moeda.format(item.custoA)}</td>
                          <td className="px-4 py-3 text-right">{item.itensB.toLocaleString("pt-BR")}</td>
                          <td className="px-4 py-3 text-right">{moeda.format(item.custoB)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

function DetalheColaboradorTabela({ detalhe }: { detalhe: DetalheColaborador }) {
  return (
    <div className="space-y-5 pt-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Custo no período</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{moeda.format(Number(detalhe.resumo.custo_total || 0))}</p>
        </div>
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Retiradas</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{Number(detalhe.resumo.retiradas_total || 0).toLocaleString("pt-BR")}</p>
        </div>
        <div className="rounded-lg border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Itens entregues</p>
          <p className="mt-2 text-xl font-semibold text-foreground">{Number(detalhe.resumo.itens_total || 0).toLocaleString("pt-BR")}</p>
        </div>
      </div>

      {detalhe.retiradas.some((item) => item.valor_total == null) && <p role="status" className="text-sm text-muted-foreground">Há itens com custo pendente. O custo exibido considera somente os valores disponíveis.</p>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Obra</th>
              <th className="px-4 py-3">EPI</th>
              <th className="px-4 py-3 text-right">Qtd.</th>
              <th className="px-4 py-3">Prazo</th>
              <th className="px-4 py-3 text-right">Custo</th>
            </tr>
          </thead>
          <tbody>
            {detalhe.retiradas.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nenhuma movimentação encontrada para o período selecionado.</td></tr>
            ) : detalhe.retiradas.map((item, indice) => (
              <tr key={`${item.retirada_id}-${item.codigo_item ?? "sem-codigo"}-${indice}`} className="border-t align-top">
                <td className="whitespace-nowrap px-4 py-3">{new Date(item.data_retirada).toLocaleDateString("pt-BR")}</td>
                <td className="px-4 py-3">{item.obra}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{item.epi}</p>
                  {item.codigo_item && <p className="text-xs text-muted-foreground">Código {item.codigo_item}</p>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  {Number(item.quantidade).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}{item.unidade ? ` ${item.unidade}` : ""}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${classePrazo(item.prazo_status)}`}>
                    {rotuloPrazo(item.prazo_status)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium">
                  {item.valor_total == null ? <span className="font-normal text-muted-foreground">Pendente SIGOB</span> : moeda.format(Number(item.valor_total))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

