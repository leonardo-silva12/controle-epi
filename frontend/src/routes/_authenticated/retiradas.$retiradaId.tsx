import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, ExternalLink, FileCheck2, ReceiptText, ShieldCheck, WifiOff } from "lucide-react";
import { toast } from "sonner";

import { ConnectivityNotice, LocalPreparationNotice, PendingQueueNotice } from "@/components/offline-feedback";
import { possuiComprovanteRecebimento } from "@/components/biometria-feedback";
import { BiometriaPiloto } from "@/components/biometria-piloto";
import { StatusBadge } from "@/components/status-badge";
import { useUiMutation } from "@/hooks/use-ui-mutation";
import { OperationFeedback } from "@/components/operation-feedback";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { formatarQuantidade, TERMO_ACEITE_EPI } from "@/lib/aceite-epi";
import { classePeriodicidade, controleUnico, descricaoSemRegra, rotuloPeriodicidade, type ControlePeriodicidade } from "@/lib/periodicidade";
import { rotuloOrigemRetirada, type OrigemRetirada } from "@/lib/origem-retirada";
import {
  OFFLINE_EVENT,
  obterFilaPorRetirada,
  obterPreparacaoPorRetirada,
  preparacaoParaRetirada,
  removerFilaOffline,
  removerPreparacaoOffline,
  salvarPreparacaoOffline,
  type AceiteOfflineFila,
  type PreparacaoOfflineLocal,
  type ResultadoPreparacaoRpc,
} from "@/lib/offline-aceites";

export const Route = createFileRoute("/_authenticated/retiradas/$retiradaId")({
  head: () => ({ meta: [
    { title: "Confirmação da retirada · Central de EPIs MCM" },
    { name: "description", content: "Conferência e confirmação biométrica da retirada de EPI." },
    { property: "og:title", content: "Confirmação da retirada · Central de EPIs MCM" },
    { property: "og:description", content: "Conferência e confirmação biométrica da retirada de EPI." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: RetiradaDetalhe,
});

type AceiteResumo = {
  id: string;
  registrado_em_servidor: string;
  metadados?: Record<string, unknown> | null;
};

type RetiradaDetalheData = {
  id: string;
  sigob_id: string | null;
  solicitacao_id: string | null;
  solicitacao_numero?: number | null;
  solicitacao_tipo?: "DIGITAL" | "CONTINGENCIA" | null;
  codigo_contingencia?: string | null;
  origem: OrigemRetirada;
  data_retirada: string;
  status: "AGUARDANDO_ACEITE" | "CONCLUIDA" | "CANCELADA";
  substitui_aceite_id: string | null;
  obras: { id: string; nome: string } | null;
  colaboradores: { id: string; re: string; nome: string; funcao: string | null; cc: string | null } | null;
  retirada_itens: Array<{
    id: string;
    codigo_item: string | null;
    descricao_item: string;
    ca: string | null;
    quantidade: number;
    unidade: string | null;
    motivo_solicitacao?: string | null;
    observacao_solicitacao?: string | null;
    created_at: string;
    retirada_item_controle: ControlePeriodicidade | ControlePeriodicidade[] | null;
  }>;
  aceites_epi: AceiteResumo[] | AceiteResumo | null;
  __offline?: boolean;
};

type SolicitacaoOrigem = {
  id: string;
  numero: number;
  tipo: "DIGITAL" | "CONTINGENCIA";
  observacao: string | null;
  solicitacao_epi_itens: Array<{
    codigo_item: string;
    motivo: string;
    observacao: string | null;
  }>;
};

type DocumentoContingencia = {
  id: string;
  arquivo_path: string;
  arquivo_nome: string;
  mime_type: string;
  tamanho_bytes: number;
  arquivo_sha256: string;
  anexado_em: string;
};


type ValeDescontoStatus = {
  vale_id: string;
  numero: number;
  status: string;
  requer_ciencia: boolean;
  ciencia_colaborador_em: string | null;
  decisao: string | null;
  decisao_em: string | null;
};

function rotuloStatusVale(status: string) {
  const rotulos: Record<string, string> = {
    AGUARDANDO_ENTREGA: "Aguardando entrega",
    AGUARDANDO_CIENCIA: "Aguardando ciência do colaborador",
    AGUARDANDO_VALOR: "Aguardando valor do SIGOB",
    AGUARDANDO_DECISAO: "Aguardando decisão do Gestor",
    ABONADO: "Abonado pelo Gestor",
    NAO_ABONADO: "Não abonado pelo Gestor",
  };
  return rotulos[status] ?? status;
}
type EstadoBiometria = {
  modo: "DESATIVADA" | "PILOTO_DEMO" | "PROVEDOR_REAL";
  provedor: string;
  exigir_para_aceite: boolean;
  participante_piloto: boolean;
  ultima_verificacao_id: string | null;
  ultima_resultado: string | null;
  ultima_prova_vida: string | null;
  ultima_match: string | null;
  ultima_capturado_em: string | null;
  ultima_valido_ate: string | null;
};

const ROTULOS_MOTIVO: Record<string, string> = {
  PRIMEIRA_ENTREGA: "Primeira entrega",
  DESGASTE_NATURAL: "Desgaste natural",
  DANIFICADO: "Danificado",
  PERDA: "Perda",
  CONTAMINACAO: "Contaminação",
  TROCA_FUNCAO_ATIVIDADE: "Troca de função/atividade",
  OUTRO: "Outro",
};

function RetiradaDetalhe() {
  const { retiradaId } = Route.useParams();
  const { data: sessao } = useSessao();
  const queryClient = useQueryClient();
  const [preparacaoLocal, setPreparacaoLocal] = useState<PreparacaoOfflineLocal | null>(null);
  const [filaOffline, setFilaOffline] = useState<AceiteOfflineFila | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [valeDescontoCiente, setValeDescontoCiente] = useState(false);

  async function carregarEstadoOffline() {
    if (!sessao || sessao.perfil !== "ALMOXARIFE") return;
    const [preparacao, fila] = await Promise.all([
      obterPreparacaoPorRetirada(sessao.userId, retiradaId),
      obterFilaPorRetirada(sessao.userId, retiradaId),
    ]);
    setPreparacaoLocal(preparacao);
    setFilaOffline(fila);
  }

  useEffect(() => {
    void carregarEstadoOffline();
    const ficouOnline = () => {
      setOnline(true);
      void carregarEstadoOffline();
    };
    const ficouOffline = () => {
      setOnline(false);
      void carregarEstadoOffline();
    };
    const mudouLocal = () => void carregarEstadoOffline();
    window.addEventListener(OFFLINE_EVENT, mudouLocal);
    window.addEventListener("online", ficouOnline);
    window.addEventListener("offline", ficouOffline);
    return () => {
      window.removeEventListener(OFFLINE_EVENT, mudouLocal);
      window.removeEventListener("online", ficouOnline);
      window.removeEventListener("offline", ficouOffline);
    };
  }, [sessao?.userId, retiradaId]);

  const { data: retirada, isLoading } = useQuery<RetiradaDetalheData | null>({
    queryKey: ["retirada", retiradaId, sessao?.userId],
    enabled: Boolean(sessao),
    queryFn: async () => {
      if (!sessao) return null;

      if (sessao.perfil === "ALMOXARIFE" && !navigator.onLine) {
        const preparacao = await obterPreparacaoPorRetirada(sessao.userId, retiradaId);
        if (!preparacao) throw new Error("Esta retirada não foi preparada para uso offline neste dispositivo.");
        return preparacaoParaRetirada(preparacao) as unknown as RetiradaDetalheData;
      }

      try {
        const { data, error } = await supabase
          .from("retiradas")
          .select(
            "id, sigob_id, solicitacao_id, origem, data_retirada, status, substitui_aceite_id, obras(id, nome), colaboradores(id, re, nome, funcao, cc), retirada_itens(id, codigo_item, descricao_item, ca, quantidade, unidade, created_at, retirada_item_controle(status, severidade_aplicada, periodicidade_dias, retirada_anterior_em, retirada_permitida_em, dias_antecipacao, motivo)), aceites_epi:aceites_epi!aceites_epi_retirada_id_fkey(id, registrado_em_servidor, metadados)",
          )
          .eq("id", retiradaId)
          .single();
        if (error) throw error;
        return data as unknown as RetiradaDetalheData;
      } catch (erro) {
        if (sessao.perfil === "ALMOXARIFE") {
          const preparacao = await obterPreparacaoPorRetirada(sessao.userId, retiradaId);
          if (preparacao) return preparacaoParaRetirada(preparacao) as unknown as RetiradaDetalheData;
        }
        throw erro;
      }
    },
  });

  const { data: solicitacaoOrigem } = useQuery<SolicitacaoOrigem | null>({
    queryKey: ["solicitacao-origem-retirada", retirada?.solicitacao_id],
    enabled: Boolean(retirada?.solicitacao_id && !retirada?.__offline && online),
    queryFn: async () => {
      if (!retirada?.solicitacao_id) return null;
      const { data, error } = await supabase
        .from("solicitacoes_epi")
        .select("id, numero, tipo, observacao, solicitacao_epi_itens(codigo_item, motivo, observacao)")
        .eq("id", retirada.solicitacao_id)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as SolicitacaoOrigem | null;
    },
  });

  const { data: valeDesconto } = useQuery<ValeDescontoStatus | null>({
    queryKey: ["vale-desconto-solicitacao", retirada?.solicitacao_id],
    enabled: Boolean(retirada?.solicitacao_id && !retirada?.__offline && online),
    queryFn: async () => {
      if (!retirada?.solicitacao_id) return null;
      const { data, error } = await supabase.rpc("obter_status_vale_desconto_solicitacao", {
        _solicitacao_id: retirada.solicitacao_id,
      });
      if (error) throw error;
      return (data?.[0] as ValeDescontoStatus | undefined) ?? null;
    },
  });

  const { data: documentoContingencia } = useQuery<DocumentoContingencia | null>({
    queryKey: ["documento-contingencia-retirada", retirada?.id],
    enabled: Boolean(retirada?.id && retirada.origem === "CONTINGENCIA" && !retirada.__offline && online),
    queryFn: async () => {
      if (!retirada?.id) return null;
      const { data, error } = await supabase
        .from("contingencia_documentos")
        .select("id, arquivo_path, arquivo_nome, mime_type, tamanho_bytes, arquivo_sha256, anexado_em")
        .eq("retirada_id", retirada.id)
        .maybeSingle();
      if (error) throw error;
      return data as DocumentoContingencia | null;
    },
  });

  const { data: urlDocumentoContingencia } = useQuery({
    queryKey: ["url-documento-contingencia", documentoContingencia?.arquivo_path, sessao?.perfil],
    enabled: Boolean(
      documentoContingencia?.arquivo_path &&
      (sessao?.perfil === "QSMS_ADMIN" || sessao?.perfil === "ALMOXARIFE") &&
      online,
    ),
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("contingencias")
        .createSignedUrl(documentoContingencia!.arquivo_path, 900);
      if (error) throw error;
      return data.signedUrl;
    },
  });

  // Ao abrir uma retirada pendente com internet, deixá-la pronta para uma queda de conexão.
  useEffect(() => {
    if (
      !sessao ||
      sessao.perfil !== "ALMOXARIFE" ||
      !retirada ||
      retirada.status !== "AGUARDANDO_ACEITE" ||
      retirada.__offline ||
      !navigator.onLine ||
      filaOffline
    ) return;

    void supabase.rpc("preparar_retirada_offline", { _retirada_id: retirada.id }).then(async ({ data, error }) => {
      if (error || !data?.[0]) return;
      const preparacao = await salvarPreparacaoOffline(sessao.userId, data[0] as ResultadoPreparacaoRpc);
      setPreparacaoLocal(preparacao);
    });
  }, [sessao?.userId, retirada?.id, retirada?.status, retirada?.__offline, Boolean(filaOffline)]);

  const podeIniciarColeta =
    sessao?.perfil === "ALMOXARIFE" &&
    retirada?.status === "AGUARDANDO_ACEITE" &&
    !retirada.__offline &&
    online &&
    !filaOffline;

  useEffect(() => {
    if (!podeIniciarColeta) return;
    void supabase.rpc("registrar_inicio_coleta", { _retirada_id: retiradaId }).then(({ error }) => {
      if (error) console.warn("Não foi possível registrar o início da coleta:", error.message);
    });
  }, [podeIniciarColeta, retiradaId]);

  const { data: estadoBiometria } = useQuery<EstadoBiometria | null>({
    queryKey: ["biometria-estado-retirada", retiradaId],
    enabled: Boolean(
      sessao?.perfil === "ALMOXARIFE" &&
      retirada?.status === "AGUARDANDO_ACEITE" &&
      !retirada?.__offline &&
      online,
    ),
    refetchInterval: 10_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("obter_estado_biometria_retirada", {
        _retirada_id: retiradaId,
      });
      if (error) throw error;
      return (data?.[0] as EstadoBiometria | undefined) ?? null;
    },
  });

  const biometriaValida = Boolean(
    estadoBiometria?.modo === "PROVEDOR_REAL" &&
    estadoBiometria.ultima_resultado === "APROVADA" &&
    estadoBiometria.ultima_match === "APROVADO" &&
    estadoBiometria.ultima_valido_ate &&
    new Date(estadoBiometria.ultima_valido_ate).getTime() > Date.now(),
  );

  const registrar = useUiMutation({
    mutationFn: async () => {
      if (!retirada) throw new Error("Retirada indisponível.");
      if (!navigator.onLine || retirada.__offline) {
        throw new Error("A confirmação digital exige conexão para validar a biometria. Para entrega imediata sem internet, utilize a contingência em papel e registre-a posteriormente.");
      }
      if (!biometriaValida) {
        throw new Error("Valide a identidade do colaborador por biometria antes de confirmar o recebimento.");
      }
      if (valeDesconto?.requer_ciencia && !valeDescontoCiente) {
        throw new Error("Confirme que o colaborador foi informado sobre o Vale Desconto antes de concluir a entrega.");
      }

      const confirmadoEm = new Date().toISOString();
      const { data, error } = await supabase.rpc("registrar_recebimento_epi_biometrico", {
        _retirada_id: retirada.id,
        _confirmado_em_dispositivo: confirmadoEm,
        _user_agent: navigator.userAgent,
        _metadados: {
          idioma: navigator.language,
          plataforma: navigator.platform || null,
          tela: `${window.screen.width}x${window.screen.height}`,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          online: true,
          metodo_confirmacao: "BIOMETRIA_FACIAL",
          vale_desconto_id: valeDesconto?.vale_id ?? null,
          vale_desconto_ciente: Boolean(valeDesconto?.requer_ciencia && valeDescontoCiente),
        },
      });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    onSuccess: async (resultado) => {
      if (preparacaoLocal) {
        await removerPreparacaoOffline(preparacaoLocal.id);
        setPreparacaoLocal(null);
      }
      setValeDescontoCiente(false);
      if (possuiComprovanteRecebimento(resultado)) {
        toast.success(`Retirada concluída com sucesso. Protocolo ${resultado?.protocolo}.`);
      } else {
        toast.warning("A resposta não confirmou a conclusão da retirada. Confira o estado atualizado antes de tentar novamente.");
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["retirada", retiradaId] }),
        queryClient.invalidateQueries({ queryKey: ["retiradas"] }),
        queryClient.invalidateQueries({ queryKey: ["solicitacoes-epi"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-retiradas"] }),
        queryClient.invalidateQueries({ queryKey: ["vale-desconto-solicitacao"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-vales-desconto"] }),
      ]);
    },
    onError: () => toast.error("Não foi possível confirmar o resultado desta operação. Verifique seu estado no sistema antes de tentar novamente. A conexão, a biometria e a ciência do Vale Desconto, quando exigida, continuam necessárias."),
  });

  async function descartarConflito() {
    if (!filaOffline || filaOffline.status !== "CONFLITO") return;
    if (!window.confirm("Descartar esta pendência offline legada? A fila local não comprova o estado atual no servidor; verifique a retirada antes de prosseguir.")) return;
    await removerFilaOffline(filaOffline.id);
    if (preparacaoLocal) await removerPreparacaoOffline(preparacaoLocal.id);
    setFilaOffline(null);
    setPreparacaoLocal(null);
    toast.info("Pendência local descartada. Com internet, abra a retirada novamente para concluir pelo fluxo biométrico.");
  }

  if (sessao?.perfil === "GESTOR_OBRA") return <Navigate to="/dashboard" replace />;
  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando...</p>;
  if (!retirada) return <p className="text-sm text-muted-foreground">Retirada não encontrada.</p>;

  const aceite = Array.isArray(retirada.aceites_epi) ? retirada.aceites_epi[0] ?? null : retirada.aceites_epi ?? null;
  const podeConfirmar = sessao?.perfil === "ALMOXARIFE" && retirada.status === "AGUARDANDO_ACEITE" && !filaOffline;
  const numeroSolicitacao = solicitacaoOrigem?.numero ?? retirada.solicitacao_numero ?? null;
  const tipoSolicitacao = solicitacaoOrigem?.tipo ?? retirada.solicitacao_tipo ?? null;
  const origemDetalhada = retirada.substitui_aceite_id
    ? "Retirada substituta de um aceite invalidado"
    : numeroSolicitacao
      ? tipoSolicitacao === "CONTINGENCIA"
        ? `Contingência CONT-${String(numeroSolicitacao).padStart(6, "0")}`
        : `Solicitação digital #${String(numeroSolicitacao).padStart(6, "0")}`
      : rotuloOrigemRetirada(retirada.origem, retirada.sigob_id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2">
            <Link to={retirada.status === "AGUARDANDO_ACEITE" || sessao?.perfil === "TST" ? "/solicitacoes" : "/retiradas"}>
              <ArrowLeft className="mr-1 size-4" />Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold text-foreground">Retirada de EPI</h1>
          <p className="text-sm text-muted-foreground">{origemDetalhada}</p>
        </div>
        {filaOffline ? (
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${filaOffline.status === "CONFLITO" ? "bg-destructive/10 text-destructive" : "bg-warning/15 text-warning-foreground"}`}>
            {filaOffline.status === "CONFLITO" ? "Conflito legado" : filaOffline.status === "ERRO" ? "Falha no envio legado" : "Pendência legada — não comprova conclusão"}
          </span>
        ) : (
          <StatusBadge status={retirada.status} />
        )}
      </div>

      <ConnectivityNotice online={online} />
      {retirada.__offline && <LocalPreparationNotice />}

      {filaOffline && (
        <div className={`rounded-xl border p-4 text-sm ${filaOffline.status === "CONFLITO" ? "border-destructive/30 bg-destructive/5" : "border-warning/30 bg-warning/10"}`}>
          <PendingQueueNotice status={filaOffline.status} legacy />
          {filaOffline.status === "CONFLITO" && online && (
            <Button className="mt-3" size="sm" variant="destructive" onClick={descartarConflito}>Descartar pendência legada</Button>
          )}
        </div>
      )}

      {retirada.substitui_aceite_id && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
          <p className="font-medium text-foreground">Retirada de substituição</p>
          <p className="mt-1 text-muted-foreground">Esta retirada foi criada para corrigir um aceite anterior que permanece preservado na auditoria.</p>
          {sessao?.perfil === "QSMS_ADMIN" && (
            <Button asChild variant="link" className="mt-1 h-auto p-0">
              <Link to="/auditoria/$aceiteId" params={{ aceiteId: retirada.substitui_aceite_id }}>Abrir aceite original</Link>
            </Button>
          )}
        </div>
      )}

      <section className="grid gap-4 rounded-xl border bg-card p-5 shadow-panel sm:grid-cols-2 lg:grid-cols-4">
        <Info rotulo="Colaborador" valor={retirada.colaboradores?.nome ?? "—"} detalhe={`R.E. ${retirada.colaboradores?.re ?? "—"}`} />
        <Info rotulo="Função" valor={retirada.colaboradores?.funcao ?? "—"} detalhe={retirada.colaboradores?.cc ? `CC ${retirada.colaboradores.cc}` : undefined} />
        <Info rotulo="Obra" valor={retirada.obras?.nome ?? "—"} />
        <Info rotulo="Data da retirada" valor={new Date(retirada.data_retirada).toLocaleString("pt-BR")} />
      </section>

      {retirada.origem === "CONTINGENCIA" && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-panel">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileCheck2 className="mt-0.5 size-5 text-amber-700" />
              <div>
                <h2 className="font-semibold text-foreground">Evidência da contingência</h2>
                {documentoContingencia ? (
                  <>
                    <p className="mt-1 text-sm text-muted-foreground">Ficha física assinada anexada como evidência da contingência. Este é um procedimento separado da confirmação biométrica digital.</p>
                    <p className="mt-2 text-xs text-muted-foreground">{documentoContingencia.arquivo_nome} · anexado em {new Date(documentoContingencia.anexado_em).toLocaleString("pt-BR")}</p>
                    <p className="mt-1 break-all font-mono text-[10px] text-muted-foreground">SHA-256: {documentoContingencia.arquivo_sha256}</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-destructive">A ficha física desta contingência não foi localizada.</p>
                )}
              </div>
            </div>
            {urlDocumentoContingencia && (
              <Button asChild size="sm" variant="outline">
                <a href={urlDocumentoContingencia} target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-2 size-4" />Visualizar ficha assinada
                </a>
              </Button>
            )}
          </div>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold text-foreground">{retirada.__offline ? "EPIs da preparação local" : "EPIs entregues"}</h2>
          <p className="text-xs text-muted-foreground">
            {retirada.status === "AGUARDANDO_ACEITE" ? "Confira os itens antes de validar a identidade e confirmar o recebimento." : "Itens registrados nesta entrega."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Código</th><th className="px-4 py-3">EPI</th><th className="px-4 py-3">CA</th><th className="px-4 py-3">Quantidade</th><th className="px-4 py-3">Prazo</th></tr>
            </thead>
            <tbody>
              {retirada.retirada_itens.slice().sort((a, b) => a.created_at.localeCompare(b.created_at)).map((item) => {
                const controle = controleUnico(item.retirada_item_controle);
                return (
                  <tr key={item.id} className="border-t align-top">
                    <td className="px-4 py-3 text-muted-foreground">{item.codigo_item ?? "—"}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{item.descricao_item}</p>
                      {(() => {
                        const itemSolicitado = solicitacaoOrigem?.solicitacao_epi_itens.find((solicitado) => solicitado.codigo_item === item.codigo_item);
                        const motivo = item.motivo_solicitacao ?? itemSolicitado?.motivo ?? null;
                        const observacao = item.observacao_solicitacao ?? itemSolicitado?.observacao ?? null;
                        if (!motivo && !observacao) return null;
                        return (
                          <div className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                            {motivo && <p><span className="font-medium text-foreground">Motivo:</span> {ROTULOS_MOTIVO[motivo] ?? motivo}</p>}
                            {observacao && <p><span className="font-medium text-foreground">Observação:</span> {observacao}</p>}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">{item.ca ?? "Não informado"}</td>
                    <td className="px-4 py-3">{formatarQuantidade(item.quantidade, item.unidade)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${classePeriodicidade(controle?.status)}`}>
                        {rotuloPeriodicidade(controle?.status)}
                      </span>
                      {controle?.status === "ANTECIPADA" && controle.retirada_permitida_em && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Permitida em {new Date(controle.retirada_permitida_em).toLocaleDateString("pt-BR")}
                          {controle.dias_antecipacao ? ` · ${controle.dias_antecipacao} dia(s) antes` : ""}
                        </p>
                      )}
                      {controle?.status === "DENTRO_PRAZO" && controle.periodicidade_dias && (
                        <p className="mt-1 text-xs text-muted-foreground">Regra: {controle.periodicidade_dias} dias</p>
                      )}
                      {controle?.status === "PRIMEIRA_RETIRADA" && controle.periodicidade_dias && (
                        <p className="mt-1 text-xs text-muted-foreground">Regra: {controle.periodicidade_dias} dias</p>
                      )}
                      {(!controle || controle.status === "SEM_REGRA") && (
                        <p className="mt-1 text-xs text-muted-foreground">{descricaoSemRegra(controle?.motivo)}</p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {valeDesconto && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-panel">
          <div className="flex items-start gap-3">
            <ReceiptText className="mt-0.5 size-5 shrink-0 text-amber-700" />
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-foreground">Vale Desconto VD-{String(valeDesconto.numero).padStart(6, "0")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Esta reposição foi solicitada por perda. O Vale foi aberto automaticamente e será avaliado pelo Gestor da Obra.
              </p>
              <p className="mt-2 text-xs font-medium text-amber-900">{rotuloStatusVale(valeDesconto.status)}</p>
              {valeDesconto.decisao_em && (
                <p className="mt-1 text-xs text-muted-foreground">Decisão registrada em {new Date(valeDesconto.decisao_em).toLocaleString("pt-BR")}.</p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">A Central registra o Vale, a decisão da Gestão e, quando não abonado, o encaminhamento ao administrativo da obra.</p>
            </div>
          </div>
        </section>
      )}

      {podeConfirmar && (
        <section className="space-y-5 rounded-xl border bg-card p-5 shadow-panel">
          {valeDesconto?.requer_ciencia && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="vale-desconto-ciente"
                  disabled={registrar.isPending}
                  checked={valeDescontoCiente}
                  onCheckedChange={(valor) => setValeDescontoCiente(valor === true)}
                  className="mt-0.5"
                />
                <label htmlFor="vale-desconto-ciente" className="cursor-pointer text-sm leading-6 text-foreground">
                  O colaborador foi informado de que a reposição por <strong>perda</strong> gerou o Vale Desconto VD-{String(valeDesconto.numero).padStart(6, "0")} para avaliação da Gestão da Obra. A biometria desta entrega ficará vinculada à ciência do registro.
                </label>
              </div>
            </div>
          )}

          <BiometriaPiloto
            retiradaId={retirada.id}
            colaboradorNome={retirada.colaboradores?.nome ?? "Colaborador"}
            colaboradorRe={retirada.colaboradores?.re ?? ""}
            indisponivelOffline={!online || Boolean(retirada.__offline)}
          />

          <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-semibold text-foreground">Confirmação de recebimento</h2>
              <p className="mt-1 text-sm leading-6 text-foreground">{TERMO_ACEITE_EPI}</p>
              <p className="mt-2 text-xs text-muted-foreground">A confirmação fica vinculada à validação biométrica, aos itens exibidos e ao registro de data/hora.</p>
            </div>
          </div>

          {!online || retirada.__offline ? (
            <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
              <p className="font-medium text-foreground">Biometria e confirmação digital indisponíveis sem conexão</p>
              <p className="mt-1 text-muted-foreground">Para uma entrega imediata, utilize a contingência física com ficha assinada e posterior registro da evidência no fluxo separado. Esta retirada digital não foi concluída offline.</p>
            </div>
          ) : biometriaValida ? (
            <div role="status" className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm text-success">
              <CheckCircle2 className="size-4 shrink-0" />Identidade verificada. Aguarde a confirmação da retirada.
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Valide a identidade acima para liberar a confirmação do recebimento.</p>
          )}

          {registrar.isError && <OperationFeedback operation={registrar} pending="Confirmando retirada..." />}
          {registrar.isPending && <p role="status" aria-atomic="true" className="text-sm text-muted-foreground">Confirmando a retirada... Aguarde a resposta. A operação ainda não foi concluída.</p>}

          <Button className="w-full sm:w-auto" size="lg" disabled={!biometriaValida || !online || Boolean(retirada.__offline) || registrar.isPending || Boolean(valeDesconto?.requer_ciencia && !valeDescontoCiente)} onClick={() => registrar.mutate()}>
            <CheckCircle2 className="mr-2 size-5" />
            {registrar.isPending ? "Confirmando recebimento..." : "Confirmar recebimento e concluir"}
          </Button>
        </section>
      )}

      {retirada.status === "AGUARDANDO_ACEITE" && sessao?.perfil === "QSMS_ADMIN" && (
        <div className="rounded-xl border border-dashed bg-card/60 p-5 text-sm text-muted-foreground">
          O SMS pode conferir a retirada, mas o aceite presencial deve ser registrado por um usuário com perfil de almoxarife vinculado à obra.
        </div>
      )}

      {aceite && sessao?.perfil === "QSMS_ADMIN" && <AceiteConcluido aceite={aceite} />}
      {aceite && sessao?.perfil !== "QSMS_ADMIN" && (
        <section className="rounded-xl border bg-card p-4 shadow-panel">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
            <div>
              <p className="font-medium text-foreground">Entrega concluída</p>
              <p className="text-sm text-muted-foreground">Registrada em {new Date(aceite.registrado_em_servidor).toLocaleString("pt-BR")}.</p>
              <div className="mt-3 space-y-1 text-sm text-foreground">
                {(aceite.metadados as Record<string, unknown> | null)?.["metodo_confirmacao"] === "BIOMETRIA_FACIAL" && <p>✓ Identidade validada por biometria</p>}
                <p>✓ Recebimento confirmado</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function Info({ rotulo, valor, detalhe }: { rotulo: string; valor: string; detalhe?: string | undefined }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{rotulo}</p>
      <p className="mt-1 font-medium text-foreground">{valor}</p>
      {detalhe && <p className="mt-0.5 text-xs text-muted-foreground">{detalhe}</p>}
    </div>
  );
}

function AceiteConcluido({ aceite }: { aceite: AceiteResumo }) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-panel">
      <div className="flex flex-wrap items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold text-foreground">Entrega concluída</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Aceite registrado em {new Date(aceite.registrado_em_servidor).toLocaleString("pt-BR")}.
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/auditoria/$aceiteId" params={{ aceiteId: aceite.id }}>Abrir auditoria</Link>
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Os dados técnicos, biometria, assinaturas históricas ou evidências de contingência física, protocolo e integridade ficam preservados na Auditoria.
          </p>
        </div>
      </div>
    </section>
  );
}
