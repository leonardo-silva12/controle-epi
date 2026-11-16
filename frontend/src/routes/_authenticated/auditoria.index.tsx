import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Ban, FileCheck2, Search, ShieldCheck } from "lucide-react";

import { OperationalListContext, OperationalTable } from "@/components/operational-list";
import { QueryTableState } from "@/components/query-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { rotuloOrigemRetirada } from "@/lib/origem-retirada";

export const Route = createFileRoute("/_authenticated/auditoria/")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Auditoria · Central de EPIs MCM" },
      { property: "og:description", content: "Consulta e auditoria das evidências de recebimento de EPI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Auditoria · Central de EPIs MCM" },
      {
        name: "description",
        content: "Consulta e auditoria das evidências de recebimento de EPI.",
      },
    ],
  }),
  component: Auditoria,
});

function Auditoria() {
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const [busca, setBusca] = useState("");
  const [obraId, setObraId] = useState("TODAS");
  const [origem, setOrigem] = useState("TODAS");
  const [status, setStatus] = useState("TODOS");
  const [dataInicial, setDataInicial] = useState("");
  const [dataFinal, setDataFinal] = useState("");

  const registrosQuery = useQuery({
    queryKey: ["auditoria-registros"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("retiradas")
        .select(
          "id, sigob_id, origem, data_retirada, status, obras(id, nome), colaboradores(id, re, nome, funcao), retirada_itens(id), aceites_epi:aceites_epi!aceites_epi_retirada_id_fkey(id, protocolo, registrado_em_servidor, integrity_payload_version, integrity_key_version, selado_em, selado_origem, aceite_invalidacoes(id, motivo_codigo, invalidado_em)), contingencia_documentos(id, arquivo_nome, anexado_em), solicitacoes_epi:solicitacoes_epi!solicitacoes_epi_retirada_id_fkey(numero, tipo)",
        )
        .order("data_retirada", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: registros } = registrosQuery;

  const obras = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const registro of registros ?? []) {
      if (registro.obras?.id && registro.obras?.nome) {
        mapa.set(registro.obras.id, registro.obras.nome);
      }
    }
    return Array.from(mapa, ([id, nome]) => ({ id, nome })).sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR"),
    );
  }, [registros]);

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const inicio = dataInicial ? new Date(`${dataInicial}T00:00:00`) : null;
    const fim = dataFinal ? new Date(`${dataFinal}T23:59:59.999`) : null;

    return (registros ?? []).filter((registro) => {
      if (obraId !== "TODAS" && registro.obras?.id !== obraId) return false;
      if (origem !== "TODAS" && registro.origem !== origem) return false;
      const aceite = Array.isArray(registro.aceites_epi)
        ? registro.aceites_epi[0] ?? null
        : registro.aceites_epi ?? null;
      const invalidacao = aceite
        ? Array.isArray(aceite.aceite_invalidacoes)
          ? aceite.aceite_invalidacoes[0] ?? null
          : aceite.aceite_invalidacoes ?? null
        : null;

      if (status === "ACEITE_INVALIDADO" && !invalidacao) return false;
      if (status === "CONCLUIDA" && (registro.status !== "CONCLUIDA" || invalidacao)) return false;
      if (status !== "TODOS" && status !== "ACEITE_INVALIDADO" && status !== "CONCLUIDA" && registro.status !== status) return false;

      const data = new Date(registro.data_retirada);
      if (inicio && data < inicio) return false;
      if (fim && data > fim) return false;

      if (!termo) return true;

      const solicitacao = Array.isArray(registro.solicitacoes_epi) ? registro.solicitacoes_epi[0] ?? null : registro.solicitacoes_epi ?? null;
      const codigoContingencia = registro.origem === "CONTINGENCIA" && solicitacao?.numero
        ? `CONT-${String(solicitacao.numero).padStart(6, "0")}`
        : null;

      return [
        registro.colaboradores?.nome,
        registro.colaboradores?.re,
        registro.obras?.nome,
        registro.sigob_id,
        aceite?.protocolo,
        codigoContingencia,
      ]
        .filter(Boolean)
        .some((valor) => String(valor).toLowerCase().includes(termo));
    });
  }, [busca, dataFinal, dataInicial, obraId, origem, registros, status]);

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;

  const invalidos = (registros ?? []).filter((item) => {
    const aceite = Array.isArray(item.aceites_epi) ? item.aceites_epi[0] ?? null : item.aceites_epi ?? null;
    if (!aceite) return false;
    const invalidacao = Array.isArray(aceite.aceite_invalidacoes) ? aceite.aceite_invalidacoes[0] ?? null : aceite.aceite_invalidacoes ?? null;
    return Boolean(invalidacao);
  }).length;
  const concluidosValidos = (registros ?? []).filter((item) => {
    if (item.status !== "CONCLUIDA") return false;
    const documentoContingencia = Array.isArray(item.contingencia_documentos) ? item.contingencia_documentos[0] ?? null : item.contingencia_documentos ?? null;
    if (item.origem === "CONTINGENCIA") return Boolean(documentoContingencia);
    const aceite = Array.isArray(item.aceites_epi) ? item.aceites_epi[0] ?? null : item.aceites_epi ?? null;
    if (!aceite) return false;
    const invalidacao = Array.isArray(aceite.aceite_invalidacoes) ? aceite.aceite_invalidacoes[0] ?? null : aceite.aceite_invalidacoes ?? null;
    return !invalidacao;
  }).length;
  const pendentes = (registros ?? []).filter((item) => item.status === "AGUARDANDO_ACEITE").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Auditoria</h1>
        <p className="text-sm text-muted-foreground">
          Consulte retiradas, protocolos e evidências preservadas pelo sistema.
        </p>
      </div>

      {registrosQuery.isSuccess && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <ResumoCard rotulo="Registros carregados" valor={registros?.length ?? 0} />
        <ResumoCard rotulo="Evidências válidas" valor={concluidosValidos} />
        <ResumoCard rotulo="Aceites invalidados" valor={invalidos} />
        <ResumoCard rotulo="Aguardando aceite" valor={pendentes} />
      </div>}

      <section className="space-y-3 rounded-xl border bg-card p-4 shadow-panel">
        <label htmlFor="busca-auditoria" className="block text-xs font-medium text-muted-foreground">Buscar registros</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="busca-auditoria" className="pl-9"
            placeholder="Buscar por colaborador, R.E., obra ou protocolo"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
          <div className="min-w-0 space-y-1"><p className="text-xs font-medium text-muted-foreground">Obra</p>
          <Select value={obraId} onValueChange={setObraId} disabled={!registrosQuery.isSuccess}>
            <SelectTrigger><SelectValue placeholder="Obra" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="TODAS">Todas as obras</SelectItem>
              {(registrosQuery.isSuccess ? obras : []).map((obra) => <SelectItem key={obra.id} value={obra.id}>{obra.nome}</SelectItem>)}
            </SelectContent>
          </Select></div>
          <div className="min-w-0 space-y-1"><p className="text-xs font-medium text-muted-foreground">Origem</p>
          <Select value={origem} onValueChange={setOrigem}>
            <SelectTrigger><SelectValue placeholder="Origem" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="TODAS">Todas as origens</SelectItem>
              <SelectItem value="SIGOB">SIGOB</SelectItem>
              <SelectItem value="SOLICITACAO">Solicitação digital</SelectItem>
              <SelectItem value="CONTINGENCIA">Contingência manual</SelectItem>
            </SelectContent>
          </Select></div>
          <div className="min-w-0 space-y-1"><p className="text-xs font-medium text-muted-foreground">Situação</p>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos os status</SelectItem>
              <SelectItem value="AGUARDANDO_ACEITE">Aguardando aceite</SelectItem>
              <SelectItem value="CONCLUIDA">Aceite válido</SelectItem>
              <SelectItem value="ACEITE_INVALIDADO">Aceite invalidado</SelectItem>
              <SelectItem value="CANCELADA">Cancelada</SelectItem>
            </SelectContent>
          </Select></div>
          <label className="min-w-0 space-y-1"><span className="text-xs font-medium text-muted-foreground">Data inicial</span>
          <Input aria-label="Data inicial" type="date" value={dataInicial} onChange={(event) => setDataInicial(event.target.value)} /></label>
          <label className="min-w-0 space-y-1"><span className="text-xs font-medium text-muted-foreground">Data final</span>
          <Input aria-label="Data final" type="date" value={dataFinal} onChange={(event) => setDataFinal(event.target.value)} /></label>
        </div>
        <OperationalListContext status={registrosQuery.status} loaded={registros?.length ?? 0} shown={filtrados.length} limit={500} filtered={Boolean(busca.trim() || dataInicial || dataFinal) || obraId !== "TODAS" || origem !== "TODAS" || status !== "TODOS"} />
        <p className="text-xs text-muted-foreground">Os indicadores acima consideram os registros carregados, antes dos filtros.</p>
      </section>

      <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <OperationalTable>
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Retirada</th>
                <th className="px-4 py-3">Colaborador</th>
                <th className="px-4 py-3">Obra</th>
                <th className="px-4 py-3">Protocolo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Evidência</th>
                <th className="px-4 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              <QueryTableState columns={7} query={registrosQuery} empty={filtrados.length === 0} filtered={Boolean(busca.trim() || dataInicial || dataFinal) || obraId !== "TODAS" || origem !== "TODAS" || status !== "TODOS"} />
              {(registrosQuery.isSuccess ? filtrados : []).map((registro) => {
                const aceite = Array.isArray(registro.aceites_epi)
                  ? registro.aceites_epi[0] ?? null
                  : registro.aceites_epi ?? null;
                const invalidacao = aceite
                  ? Array.isArray(aceite.aceite_invalidacoes)
                    ? aceite.aceite_invalidacoes[0] ?? null
                    : aceite.aceite_invalidacoes ?? null
                  : null;
                const documentoContingencia = Array.isArray(registro.contingencia_documentos)
                  ? registro.contingencia_documentos[0] ?? null
                  : registro.contingencia_documentos ?? null;
                const solicitacao = Array.isArray(registro.solicitacoes_epi)
                  ? registro.solicitacoes_epi[0] ?? null
                  : registro.solicitacoes_epi ?? null;
                const codigoContingencia = registro.origem === "CONTINGENCIA" && solicitacao?.numero
                  ? `CONT-${String(solicitacao.numero).padStart(6, "0")}`
                  : null;
                const statusExibido = invalidacao ? "ACEITE_INVALIDADO" : registro.status;
                return (
                  <tr key={registro.id} className="border-t align-top">
                    <td data-label="Retirada" className="whitespace-nowrap px-4 py-3">
                      <p>{new Date(registro.data_retirada).toLocaleString("pt-BR")}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {rotuloOrigemRetirada(registro.origem, registro.sigob_id)}
                      </p>
                    </td>
                    <td data-label="Colaborador" className="px-4 py-3">
                      <p className="font-medium text-foreground">{registro.colaboradores?.nome ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">R.E. {registro.colaboradores?.re ?? "—"}</p>
                    </td>
                    <td data-label="Obra" className="px-4 py-3">{registro.obras?.nome ?? "—"}</td>
                    <td data-label="Protocolo" className="px-4 py-3 font-mono text-xs">{aceite?.protocolo ?? codigoContingencia ?? "—"}</td>
                    <td data-label="Status" className="px-4 py-3"><StatusBadge status={statusExibido} /></td>
                    <td data-label="Evidência" className="px-4 py-3">
                      {invalidacao ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                          <Ban className="size-3.5" />Invalidado
                        </span>
                      ) : documentoContingencia ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                          <FileCheck2 className="size-3.5" />Ficha física anexada
                        </span>
                      ) : aceite ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-1 text-xs font-medium text-success">
                          <ShieldCheck className="size-3.5" />
                          {aceite.selado_origem === "REGISTRO" ? "Selada no registro" : "Selada na migração"}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Sem evidência</span>
                      )}
                    </td>
                    <td data-label="Ação" className="px-4 py-3 text-right">
                      {aceite ? (
                        <Button asChild size="sm" variant="outline">
                          <Link to="/auditoria/$aceiteId" params={{ aceiteId: aceite.id }}>
                            <FileCheck2 className="mr-1.5 size-4" />
                            Dossiê
                          </Link>
                        </Button>
                      ) : (
                        <Button asChild size="sm" variant="ghost">
                          <Link to="/retiradas/$retiradaId" params={{ retiradaId: registro.id }}>
                            Visualizar
                          </Link>
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </OperationalTable>
      </section>
    </div>
  );
}

function ResumoCard({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-panel">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{rotulo}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{valor.toLocaleString("pt-BR")}</p>
    </div>
  );
}
