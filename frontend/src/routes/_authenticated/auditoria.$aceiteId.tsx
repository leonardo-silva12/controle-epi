import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Clock3,
  FileDown,
  RefreshCw,
  ScanFace,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { formatarQuantidade, sha256Blob } from "@/lib/aceite-epi";
import { emitirDocumentoEpi } from "@/lib/documentos-auditaveis";
import { MOTIVOS_INVALIDACAO, rotuloMotivoInvalidacao } from "@/lib/invalidacao-aceite";
import { rotuloOrigemRetirada } from "@/lib/origem-retirada";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/auditoria/$aceiteId")({
  head: () => ({ meta: [{ title: "Dossiê de Evidências · Central de EPIs MCM" },
      { name: "description", content: "Dossiê auditável das evidências de recebimento de EPI." },
      { property: "og:title", content: "Dossiê de Evidências · Central de EPIs MCM" },
      { property: "og:description", content: "Dossiê auditável das evidências de recebimento de EPI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }] }),
  component: DossieAceite,
});

type SnapshotItem = {
  id?: string;
  codigo_item?: string | null;
  descricao_item?: string;
  ca?: string | null;
  quantidade?: number | string;
  unidade?: string | null;
};

type SnapshotAceite = {
  retirada_id?: string;
  sigob_id?: string | null;
  origem?: string;
  data_retirada?: string;
  obra?: { id?: string; nome?: string };
  colaborador?: { id?: string; re?: string; nome?: string; funcao?: string | null; cc?: string | null };
  itens?: SnapshotItem[];
  termo_versao?: string;
  termo_texto?: string;
};

function DossieAceite() {
  const { aceiteId } = Route.useParams();
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dialogInvalidacao, setDialogInvalidacao] = useState(false);
  const [motivoInvalidacao, setMotivoInvalidacao] = useState("");
  const [observacaoInvalidacao, setObservacaoInvalidacao] = useState("");

  const emitirComprovante = useMutation({
    mutationFn: () => {
      if (!aceite?.retirada_id) throw new Error("O aceite ainda não foi carregado.");
      return emitirDocumentoEpi({ tipo: "COMPROVANTE_ACEITE", retiradaIds: [aceite.retirada_id] });
    },
    onSuccess: (documento) => {
      toast.success("Comprovante emitido e registrado na auditoria.");
      navigate({ to: "/documentos/emitidos/$documentoId", params: { documentoId: documento.documento_id } });
    },
    onError: (erro) => toast.error(erro instanceof Error ? erro.message : "Não foi possível emitir o comprovante."),
  });

  const { data: aceite, isLoading } = useQuery({
    queryKey: ["auditoria-dossie", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("aceites_epi")
        .select(
          "id, retirada_id, protocolo, termo_versao, termo_texto, snapshot, snapshot_hash, assinatura_arquivo, assinatura_hash, confirmado_por, assinado_em_dispositivo, registrado_em_servidor, ip, user_agent, metadados, integrity_hmac, integrity_key_version, integrity_payload_version, selado_em, selado_origem, profiles!aceites_epi_confirmado_por_fkey(nome, perfil), retiradas:retiradas!aceites_epi_retirada_id_fkey(id, sigob_id, origem, data_retirada, status, substitui_aceite_id, obras(id, nome), colaboradores(id, re, nome, funcao, cc))",
        )
        .eq("id", aceiteId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: biometria } = useQuery({
    queryKey: ["auditoria-biometria", aceiteId],
    queryFn: async () => {
      const { data: vinculo, error: erroVinculo } = await supabase
        .from("biometria_vinculos_aceite")
        .select("aceite_id, verificacao_id, vinculado_em, integrity_hmac, integrity_key_version, integrity_payload_version")
        .eq("aceite_id", aceiteId)
        .maybeSingle();
      if (erroVinculo) throw erroVinculo;
      if (!vinculo) return null;

      const { data: verificacao, error: erroVerificacao } = await supabase
        .from("biometria_verificacoes")
        .select("id, provedor, modo, provider_transaction_id, resultado, prova_vida_resultado, match_resultado, score, threshold, capturado_em, registrado_em, valido_ate, metadados, integrity_hmac, integrity_key_version, integrity_payload_version")
        .eq("id", vinculo.verificacao_id)
        .single();
      if (erroVerificacao) throw erroVerificacao;
      return { vinculo, verificacao };
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: integridadeBiometria } = useQuery({
    queryKey: ["auditoria-biometria-integridade", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("verificar_integridade_biometria_aceite", {
        _aceite_id: aceiteId,
      });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    enabled: Boolean(biometria) && sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: invalidacao } = useQuery({
    queryKey: ["auditoria-invalidacao", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("aceite_invalidacoes")
        .select("id, motivo_codigo, observacao, invalidado_em, invalidado_por, profiles!aceite_invalidacoes_invalidado_por_fkey(nome)")
        .eq("aceite_id", aceiteId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: substituta } = useQuery({
    queryKey: ["auditoria-substituta", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("retiradas")
        .select("id, status, data_retirada, colaboradores(nome, re), aceites_epi:aceites_epi!aceites_epi_retirada_id_fkey(id, protocolo)")
        .eq("substitui_aceite_id", aceiteId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const invalidar = useMutation({
    mutationFn: async () => {
      if (!motivoInvalidacao) throw new Error("Selecione o motivo da invalidação.");
      if (observacaoInvalidacao.trim().length < 10) throw new Error("Informe uma observação com pelo menos 10 caracteres.");
      const { data, error } = await supabase.rpc("invalidar_aceite_epi", {
        _aceite_id: aceiteId,
        _motivo_codigo: motivoInvalidacao,
        _observacao: observacaoInvalidacao.trim(),
      });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    onSuccess: async () => {
      toast.success("Aceite invalidado. A evidência original foi preservada.");
      setDialogInvalidacao(false);
      setMotivoInvalidacao("");
      setObservacaoInvalidacao("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["auditoria-invalidacao", aceiteId] }),
        queryClient.invalidateQueries({ queryKey: ["auditoria-eventos"] }),
        queryClient.invalidateQueries({ queryKey: ["auditoria-registros"] }),
        queryClient.invalidateQueries({ queryKey: ["documentos-retiradas-concluidas"] }),
        queryClient.invalidateQueries({ queryKey: ["documentos-emitidos"] }),
      ]);
    },
    onError: (erro) => toast.error(erro instanceof Error ? erro.message : "Não foi possível invalidar o aceite."),
  });

  const { data: integridade, refetch: verificarNovamente, isFetching: verificando } = useQuery({
    queryKey: ["auditoria-integridade", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("verificar_integridade_aceite", { _aceite_id: aceiteId });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    enabled: Boolean(aceite) && sessao?.perfil === "QSMS_ADMIN",
    staleTime: 30_000,
  });

  const { data: eventos } = useQuery({
    queryKey: ["auditoria-eventos", aceite?.retirada_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("eventos_aceite")
        .select("id, tipo_evento, data_hora, usuario_id, dados_adicionais, profiles!eventos_aceite_usuario_id_fkey(nome, perfil)")
        .eq("retirada_id", aceite!.retirada_id)
        .order("data_hora", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: Boolean(aceite?.retirada_id) && sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: assinatura } = useQuery({
    queryKey: ["auditoria-assinatura", aceite?.assinatura_arquivo, aceite?.assinatura_hash],
    queryFn: async () => {
      const { data, error } = await supabase.storage.from("aceites").download(aceite!.assinatura_arquivo!);
      if (error) throw error;
      const hashAtual = await sha256Blob(data);
      const { data: urlData, error: urlError } = await supabase.storage
        .from("aceites")
        .createSignedUrl(aceite!.assinatura_arquivo!, 300);
      if (urlError) throw urlError;
      return { url: urlData.signedUrl, hashAtual, hashValido: hashAtual === aceite!.assinatura_hash!.toLowerCase() };
    },
    enabled: Boolean(aceite?.assinatura_arquivo),
    staleTime: 60_000,
  });

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;
  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando dossiê...</p>;
  if (!aceite) return <p className="text-sm text-muted-foreground">Aceite não encontrado.</p>;

  const snapshot = aceite.snapshot as SnapshotAceite;
  const retirada = aceite.retiradas;
  const perfilConfirmador = aceite.profiles;
  const temAssinatura = Boolean(aceite.assinatura_arquivo && aceite.assinatura_hash);
  const arquivoValido = temAssinatura ? assinatura?.hashValido : undefined;
  const seloValido = integridade?.integro === true;
  const metadadosAceite = (aceite.metadados ?? {}) as Record<string, unknown>;
  const confirmacaoBiometrica = metadadosAceite["metodo_confirmacao"] === "BIOMETRIA_FACIAL" || !temAssinatura;
  const biometriaValida = Boolean(
    biometria?.verificacao?.modo === "REAL" &&
    biometria.verificacao.resultado === "APROVADA" &&
    biometria.verificacao.match_resultado === "APROVADO" &&
    integridadeBiometria?.integro === true,
  );
  const verificacaoCompleta = seloValido && (temAssinatura ? arquivoValido === true : confirmacaoBiometrica && biometriaValida);
  const houveDivergencia = integridade?.integro === false || (temAssinatura ? arquivoValido === false : integridadeBiometria?.integro === false);
  const metadadosOffline = metadadosAceite["offline"] as
    | { capturado_offline?: boolean; preparado_em?: string; sincronizado_em?: string; preparacao_id?: string }
    | undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2">
            <Link to="/auditoria"><ArrowLeft className="mr-1 size-4" />Voltar para auditoria</Link>
          </Button>
          <h1 className="text-2xl font-semibold text-foreground">Dossiê de Evidências</h1>
          <p className="font-mono text-sm text-muted-foreground">{aceite.protocolo}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => verificarNovamente()} disabled={verificando}>
            <RefreshCw className={`mr-2 size-4 ${verificando ? "animate-spin" : ""}`} />
            Verificar novamente
          </Button>
          <Button onClick={() => emitirComprovante.mutate()} disabled={emitirComprovante.isPending || !verificacaoCompleta || Boolean(invalidacao)}>
            <FileDown className="mr-2 size-4" />
            {emitirComprovante.isPending ? "Emitindo..." : "Gerar comprovante"}
          </Button>
          {!invalidacao && (
            <Button variant="destructive" onClick={() => setDialogInvalidacao(true)}>
              <Ban className="mr-2 size-4" />Invalidar aceite
            </Button>
          )}
          {invalidacao && !substituta && (
            <Button asChild>
              <Link to="/substituicao/$aceiteId" params={{ aceiteId }}>Criar retirada substituta</Link>
            </Button>
          )}
          {substituta && (
            <Button asChild variant="outline">
              <Link to="/retiradas/$retiradaId" params={{ retiradaId: substituta.id }}>Abrir substituição</Link>
            </Button>
          )}
        </div>
      </div>

      {invalidacao && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <div className="flex gap-3">
            <Ban className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="min-w-0">
              <p className="font-semibold text-destructive">Aceite invalidado</p>
              <p className="mt-1 text-sm text-foreground">
                O registro original continua íntegro e preservado para auditoria, mas não é mais considerado um aceite válido para novos documentos.
              </p>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <Dado rotulo="Motivo" valor={rotuloMotivoInvalidacao(invalidacao.motivo_codigo)} />
                <Dado rotulo="Invalidado em" valor={new Date(invalidacao.invalidado_em).toLocaleString("pt-BR")} />
                <Dado rotulo="Responsável" valor={invalidacao.profiles?.nome ?? invalidacao.invalidado_por} />
                <Dado rotulo="Observação" valor={invalidacao.observacao} classe="sm:col-span-2" />
              </dl>
              {substituta && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Retirada substituta criada em {new Date(substituta.data_retirada).toLocaleString("pt-BR")}.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {retirada?.substitui_aceite_id && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
          <p className="font-medium text-foreground">Este aceite é uma substituição de um registro anterior.</p>
          <Button asChild variant="link" className="mt-1 h-auto p-0">
            <Link to="/auditoria/$aceiteId" params={{ aceiteId: retirada.substitui_aceite_id }}>Abrir aceite original</Link>
          </Button>
        </div>
      )}

      <IntegridadeBanner
        completo={verificacaoCompleta}
        divergencia={houveDivergencia}
        seloValido={seloValido}
        arquivoValido={arquivoValido}
        verificadoEm={integridade?.verificado_em ?? null}
      />

      {metadadosOffline?.capturado_offline && (
        <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <Clock3 className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Aceite coletado em modo offline</p>
            <p className="mt-1 text-sm text-muted-foreground">
              A assinatura foi capturada no dispositivo sem conexão e sincronizada posteriormente. O servidor conferiu o snapshot preparado antes de registrar o aceite.
            </p>
            {aceite.assinado_em_dispositivo && (
              <p className="mt-1 text-xs text-muted-foreground">
                Coleta: {new Date(aceite.assinado_em_dispositivo).toLocaleString("pt-BR")} · Registro no servidor: {new Date(aceite.registrado_em_servidor).toLocaleString("pt-BR")}
              </p>
            )}
          </div>
        </div>
      )}

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <TituloBloco numero="1" titulo="Identificação" />
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Dado rotulo="Colaborador" valor={snapshot.colaborador?.nome ?? retirada?.colaboradores?.nome ?? "—"} />
          <Dado rotulo="R.E." valor={snapshot.colaborador?.re ?? retirada?.colaboradores?.re ?? "—"} />
          <Dado rotulo="Função" valor={snapshot.colaborador?.funcao ?? retirada?.colaboradores?.funcao ?? "—"} />
          <Dado rotulo="CC" valor={snapshot.colaborador?.cc ?? retirada?.colaboradores?.cc ?? "—"} />
          <Dado rotulo="Obra" valor={snapshot.obra?.nome ?? retirada?.obras?.nome ?? "—"} />
          <Dado rotulo="Origem" valor={rotuloOrigemRetirada(snapshot.origem ?? retirada?.origem ?? "", snapshot.sigob_id ?? retirada?.sigob_id)} />
          <Dado rotulo="ID SIGOB" valor={snapshot.sigob_id ?? retirada?.sigob_id ?? "—"} mono />
          <Dado rotulo="Protocolo" valor={aceite.protocolo} mono />
        </dl>
      </section>

      <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <div className="p-5"><TituloBloco numero="2" titulo="Retirada aceita" /></div>
        <div className="border-t px-5 py-3 text-sm text-muted-foreground">
          Data da retirada: {new Date(snapshot.data_retirada ?? retirada!.data_retirada).toLocaleString("pt-BR")}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Código</th><th className="px-4 py-3">EPI</th><th className="px-4 py-3">CA</th><th className="px-4 py-3">Quantidade</th></tr>
            </thead>
            <tbody>
              {(snapshot.itens ?? []).map((item, indice) => (
                <tr key={item.id ?? indice} className="border-t">
                  <td className="px-4 py-3 text-muted-foreground">{item.codigo_item ?? "—"}</td>
                  <td className="px-4 py-3 font-medium text-foreground">{item.descricao_item ?? "—"}</td>
                  <td className="px-4 py-3">{item.ca ?? "Não registrado"}</td>
                  <td className="px-4 py-3">{formatarQuantidade(item.quantidade ?? 0, item.unidade)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <TituloBloco numero="3" titulo="Manifestação do colaborador" />
        <div className="mt-4 rounded-lg border bg-muted/30 p-4 text-sm leading-6 text-foreground">
          {aceite.termo_texto}
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Dado rotulo="Versão do termo" valor={aceite.termo_versao} mono />
            <Dado
              rotulo={temAssinatura ? "Assinado no dispositivo" : "Confirmado no dispositivo"}
              valor={aceite.assinado_em_dispositivo ? new Date(aceite.assinado_em_dispositivo).toLocaleString("pt-BR") : "Não informado"}
            />
            <Dado rotulo="Registrado no servidor" valor={new Date(aceite.registrado_em_servidor).toLocaleString("pt-BR")} />
            <Dado rotulo="Conduzido por" valor={perfilConfirmador?.nome ?? aceite.confirmado_por} />
          </dl>
          <div>
            {temAssinatura ? (
              <>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Assinatura registrada</p>
                <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-lg border bg-white p-3">
                  {assinatura?.url ? (
                    <img src={assinatura.url} alt="Assinatura do colaborador" className="max-h-36 max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-muted-foreground">Carregando assinatura...</span>
                  )}
                </div>
                {arquivoValido !== undefined && (
                  <p className={`mt-2 text-xs font-medium ${arquivoValido ? "text-success" : "text-destructive"}`}>
                    {arquivoValido ? "Hash do arquivo confere com o registro." : "Divergência no hash do arquivo de assinatura."}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Método de confirmação</p>
                <div className="flex min-h-36 items-center justify-center rounded-lg border border-success/30 bg-success/5 p-4 text-center">
                  <div>
                    <ScanFace className="mx-auto size-7 text-success" />
                    <p className="mt-2 font-medium text-foreground">Biometria facial + confirmação eletrônica</p>
                    <p className="mt-1 text-xs text-muted-foreground">Não há arquivo de assinatura desenhada para este registro.</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <TituloBloco numero="4" titulo="Identificação biométrica" />
        {biometria ? (
          biometria.verificacao.modo === "REAL" ? (
            <div className="mt-4 space-y-4">
              <div className="flex gap-3 rounded-lg border border-success/30 bg-success/5 p-4 text-sm">
                <ScanFace className="mt-0.5 size-5 shrink-0 text-success" />
                <div>
                  <p className="font-semibold text-success">Verificação biométrica vinculada ao aceite</p>
                  <p className="mt-1 text-foreground">
                    {biometria.verificacao.provedor === "MCM_LOCAL_PILOTO"
                      ? "Resultado do motor biométrico local piloto, assinado pelo serviço da estação e vinculado de forma imutável a este aceite. O antifraude permanece experimental."
                      : "A verificação foi registrada pelo provedor biométrico configurado e vinculada de forma imutável a este aceite."}
                  </p>
                </div>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Dado rotulo="Provedor" valor={biometria.verificacao.provedor} />
                <Dado rotulo="Resultado" valor={biometria.verificacao.resultado} />
                <Dado rotulo="Prova de vida" valor={biometria.verificacao.prova_vida_resultado} />
                <Dado rotulo="Comparação 1:1" valor={biometria.verificacao.match_resultado} />
                <Dado rotulo="Capturado em" valor={new Date(biometria.verificacao.capturado_em).toLocaleString("pt-BR")} />
                <Dado rotulo="Transação do provedor" valor={biometria.verificacao.provider_transaction_id ?? "—"} mono />
                <Dado rotulo="Selo da verificação" valor={biometria.verificacao.integrity_hmac} mono classe="sm:col-span-2 lg:col-span-3" />
                <Dado rotulo="Integridade biométrica" valor={integridadeBiometria?.integro === true ? "Verificada" : integridadeBiometria?.integro === false ? "Divergência" : "Verificando"} />
              </dl>
            </div>
          ) : (
            <div className="mt-4 flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
              <ScanFace className="mt-0.5 size-5 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">Demonstração do fluxo biométrico vinculada</p>
                <p className="mt-1 text-muted-foreground">A câmera foi testada antes do aceite, mas não houve comparação facial nem prova de vida. Esta evidência não confirma a identidade do colaborador.</p>
                <p className="mt-2 text-xs text-muted-foreground">Registrada em {new Date(biometria.verificacao.capturado_em).toLocaleString("pt-BR")} · Nenhuma imagem facial armazenada.</p>
                <p className={`mt-1 text-xs font-medium ${integridadeBiometria?.integro === false ? "text-destructive" : "text-muted-foreground"}`}>
                  Integridade do registro/vínculo: {integridadeBiometria?.integro === true ? "verificada" : integridadeBiometria?.integro === false ? "divergência" : "verificando"}.
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Nenhuma verificação biométrica foi vinculada a este aceite. O registro permanece sustentado pelas demais evidências do dossiê.
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <TituloBloco numero="5" titulo="Evidências técnicas" />
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Dado rotulo="Usuário responsável" valor={perfilConfirmador?.nome ?? aceite.confirmado_por} />
          <Dado rotulo="IP observado" valor={aceite.ip ?? "Não disponível"} mono />
          <Dado rotulo="Versão do selo" valor={aceite.integrity_payload_version} mono />
          <Dado rotulo="Chave de integridade" valor={`Versão ${aceite.integrity_key_version}`} />
          <Dado rotulo="Selado em" valor={new Date(aceite.selado_em).toLocaleString("pt-BR")} />
          <Dado rotulo="Origem da selagem" valor={aceite.selado_origem === "REGISTRO" ? "No momento do aceite" : "Migração da Etapa 3"} />
          <Dado rotulo="Hash do snapshot" valor={aceite.snapshot_hash} mono classe="sm:col-span-2 lg:col-span-3" />
          <Dado rotulo="Hash da assinatura" valor={aceite.assinatura_hash ?? "Não aplicável — confirmação biométrica"} mono classe="sm:col-span-2 lg:col-span-3" />
          <Dado rotulo="Selo HMAC" valor={aceite.integrity_hmac} mono classe="sm:col-span-2 lg:col-span-3" />
          <Dado rotulo="Navegador/dispositivo" valor={aceite.user_agent ?? "Não informado"} classe="sm:col-span-2 lg:col-span-3" />
        </dl>
        <div className="mt-4 rounded-lg border bg-muted/30 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Metadados complementares</p>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-xs text-foreground">
            {JSON.stringify(aceite.metadados, null, 2)}
          </pre>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5 shadow-panel">
        <TituloBloco numero="6" titulo="Integridade e linha do tempo" />
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <VerificacaoCard rotulo="Snapshot" ok={integridade?.snapshot_hash_valido} />
          <VerificacaoCard rotulo="Selo HMAC" ok={integridade?.hmac_valido} />
          <VerificacaoCard rotulo={temAssinatura ? "Arquivo da assinatura" : "Biometria vinculada"} ok={temAssinatura ? arquivoValido : biometriaValida} />
        </div>
        <div className="mt-6 border-t pt-5">
          <h3 className="font-semibold text-foreground">Linha do tempo</h3>
          <div className="mt-4 space-y-0">
            {(eventos ?? []).map((evento, indice) => (
              <div key={evento.id} className="grid grid-cols-[22px_1fr] gap-3">
                <div className="flex flex-col items-center">
                  <span className="mt-1 size-2.5 rounded-full bg-primary" />
                  {indice < (eventos?.length ?? 0) - 1 && <span className="min-h-12 w-px flex-1 bg-border" />}
                </div>
                <div className="pb-5">
                  <p className="font-medium text-foreground">{rotuloEvento(evento.tipo_evento)}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(evento.data_hora).toLocaleString("pt-BR")}
                    {evento.profiles?.nome ? ` · ${evento.profiles.nome}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Dialog open={dialogInvalidacao} onOpenChange={setDialogInvalidacao}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invalidar aceite</DialogTitle>
            <DialogDescription>
              Esta ação não apaga nem altera a evidência original. O aceite será marcado como inválido e permanecerá disponível para auditoria.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Motivo</Label>
              <Select value={motivoInvalidacao} onValueChange={setMotivoInvalidacao}>
                <SelectTrigger><SelectValue placeholder="Selecione o motivo" /></SelectTrigger>
                <SelectContent>
                  {MOTIVOS_INVALIDACAO.map((motivo) => <SelectItem key={motivo.value} value={motivo.value}>{motivo.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="observacao-invalidacao">Observação obrigatória</Label>
              <Textarea
                id="observacao-invalidacao"
                value={observacaoInvalidacao}
                onChange={(event) => setObservacaoInvalidacao(event.target.value)}
                placeholder="Explique objetivamente por que este aceite deve ser invalidado."
                className="min-h-28"
              />
              <p className="text-xs text-muted-foreground">Mínimo de 10 caracteres. Documentos já emitidos serão sinalizados automaticamente no QR de verificação.</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogInvalidacao(false)}>Cancelar</Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => invalidar.mutate()}
              disabled={invalidar.isPending || !motivoInvalidacao || observacaoInvalidacao.trim().length < 10}
            >
              <Ban className="mr-2 size-4" />{invalidar.isPending ? "Invalidando..." : "Confirmar invalidação"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IntegridadeBanner({
  completo,
  divergencia,
  seloValido,
  arquivoValido,
  verificadoEm,
}: {
  completo: boolean;
  divergencia: boolean;
  seloValido: boolean;
  arquivoValido: boolean | undefined;
  verificadoEm: string | null;
}) {
  if (divergencia) {
    return (
      <div className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="font-semibold text-destructive">Integridade comprometida</p>
          <p className="mt-1 text-sm text-foreground">Foi encontrada divergência entre a evidência atual e o conteúdo selado.</p>
        </div>
      </div>
    );
  }

  if (completo) {
    return (
      <div className="flex gap-3 rounded-xl border border-success/30 bg-success/5 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" />
        <div>
          <p className="font-semibold text-success">Integridade verificada</p>
          <p className="mt-1 text-sm text-foreground">
            Snapshot, selo criptográfico e método de confirmação correspondem ao registro preservado.
          </p>
          {verificadoEm && <p className="mt-1 text-xs text-muted-foreground">Verificado em {new Date(verificadoEm).toLocaleString("pt-BR")}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 rounded-xl border bg-card p-4 shadow-panel">
      <Clock3 className="mt-0.5 size-5 shrink-0 text-primary" />
      <div>
        <p className="font-semibold text-foreground">Verificação em andamento</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {seloValido
            ? arquivoValido === undefined
              ? "O selo do banco é válido; conferindo as demais evidências vinculadas."
              : "Conferindo os componentes da evidência."
            : "Validando a evidência no servidor."}
        </p>
      </div>
    </div>
  );
}

function TituloBloco({ numero, titulo }: { numero: string; titulo: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{numero}</span>
      <h2 className="font-semibold text-foreground">{titulo}</h2>
    </div>
  );
}

function Dado({
  rotulo,
  valor,
  mono = false,
  classe = "",
}: {
  rotulo: string;
  valor: string;
  mono?: boolean;
  classe?: string;
}) {
  return (
    <div className={`min-w-0 ${classe}`}>
      <dt className="text-xs text-muted-foreground">{rotulo}</dt>
      <dd className={`mt-0.5 break-all text-foreground ${mono ? "font-mono text-xs" : "font-medium"}`}>{valor}</dd>
    </div>
  );
}

function VerificacaoCard({ rotulo, ok }: { rotulo: string; ok: boolean | undefined }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-2">
        {ok === true ? (
          <CheckCircle2 className="size-4 text-success" />
        ) : ok === false ? (
          <AlertTriangle className="size-4 text-destructive" />
        ) : (
          <Clock3 className="size-4 text-muted-foreground" />
        )}
        <p className="text-sm font-medium text-foreground">{rotulo}</p>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{ok === true ? "Válido" : ok === false ? "Divergência" : "Verificando"}</p>
    </div>
  );
}

function rotuloEvento(tipo: string) {
  const mapa: Record<string, string> = {
    RETIRADA_CRIADA: "Retirada registrada",
    COLETA_INICIADA: "Coleta de aceite iniciada",
    ACEITE_REGISTRADO: "Aceite concluído e evidência registrada",
    INTEGRIDADE_SELADA_MIGRACAO: "Selo de integridade estabelecido na Etapa 3",
    COMPROVANTE_GERADO: "Comprovante individual emitido",
    FICHA_CONSOLIDADA_GERADA: "Ficha consolidada emitida",
    ACEITE_INVALIDADO: "Aceite invalidado pelo SMS",
    RETIRADA_SUBSTITUTA_CRIADA: "Retirada substituta criada",
    SUBSTITUICAO_DE_ACEITE: "Retirada criada para substituir aceite anterior",
    PREPARACAO_OFFLINE_CRIADA: "Retirada preparada para operação offline",
    ACEITE_CAPTURADO_OFFLINE: "Aceite coletado sem conexão",
    SINCRONIZACAO_OFFLINE_CONCLUIDA: "Aceite offline sincronizado com o servidor",
    SINCRONIZACAO_OFFLINE_RECUSADA: "Sincronização offline recusada por conflito",
    BIOMETRIA_DEMO_REGISTRADA: "Demonstração biométrica registrada",
    BIOMETRIA_DEMO_VINCULADA_AO_ACEITE: "Demonstração biométrica vinculada ao aceite",
    BIOMETRIA_VINCULADA_AO_ACEITE: "Verificação biométrica vinculada ao aceite",
  };
  return mapa[tipo] ?? tipo.replaceAll("_", " ");
}
