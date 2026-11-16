import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FileCheck2, FileText, History, Search } from "lucide-react";
import { toast } from "sonner";

import { QueryState, QueryTableState } from "@/components/query-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { emitirDocumentoEpi, rotuloTipoDocumento } from "@/lib/documentos-auditaveis";

export const Route = createFileRoute("/_authenticated/documentos/")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Documentos · Central de EPIs MCM" },
      { property: "og:description", content: "Emissão de comprovantes e fichas de EPI a partir de evidências auditáveis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Documentos · Central de EPIs MCM" },
      { name: "description", content: "Emissão de comprovantes e fichas de EPI a partir de evidências auditáveis." },
    ],
  }),
  component: Documentos,
});

type RetiradaConcluida = {
  id: string;
  origem: string;
  data_retirada: string;
  colaborador_id: string;
  colaboradores: { id: string; re: string; nome: string; funcao: string | null } | null;
  obras: { nome: string } | null;
  aceites_epi:
    | { id: string; protocolo: string; registrado_em_servidor: string; aceite_invalidacoes: { id: string } | { id: string }[] | null }
    | { id: string; protocolo: string; registrado_em_servidor: string; aceite_invalidacoes: { id: string } | { id: string }[] | null }[]
    | null;
  contingencia_documentos:
    | { id: string; arquivo_nome: string; anexado_em: string }
    | { id: string; arquivo_nome: string; anexado_em: string }[]
    | null;
  solicitacoes_epi:
    | { numero: number; tipo: string }
    | { numero: number; tipo: string }[]
    | null;
};

function inicioAnoAtual() {
  return `${new Date().getFullYear()}-01-01`;
}

function hoje() {
  const agora = new Date();
  const offset = agora.getTimezoneOffset() * 60_000;
  return new Date(agora.getTime() - offset).toISOString().slice(0, 10);
}

function normalizarAceite(valor: RetiradaConcluida["aceites_epi"]) {
  return Array.isArray(valor) ? valor[0] ?? null : valor ?? null;
}

function normalizarContingencia(valor: RetiradaConcluida["contingencia_documentos"]) {
  return Array.isArray(valor) ? valor[0] ?? null : valor ?? null;
}

function normalizarSolicitacao(valor: RetiradaConcluida["solicitacoes_epi"]) {
  return Array.isArray(valor) ? valor[0] ?? null : valor ?? null;
}

function aceiteEhValido(valor: RetiradaConcluida["aceites_epi"]) {
  const aceite = normalizarAceite(valor);
  if (!aceite) return false;
  const invalidacao = Array.isArray(aceite.aceite_invalidacoes)
    ? aceite.aceite_invalidacoes[0] ?? null
    : aceite.aceite_invalidacoes ?? null;
  return !invalidacao;
}

function retiradaTemEvidencia(retirada: RetiradaConcluida) {
  if (retirada.origem === "CONTINGENCIA") return Boolean(normalizarContingencia(retirada.contingencia_documentos));
  return aceiteEhValido(retirada.aceites_epi);
}

function protocoloEvidencia(retirada: RetiradaConcluida) {
  if (retirada.origem === "CONTINGENCIA") {
    const solicitacao = normalizarSolicitacao(retirada.solicitacoes_epi);
    return solicitacao?.numero ? `CONT-${String(solicitacao.numero).padStart(6, "0")}` : "Contingência";
  }
  return normalizarAceite(retirada.aceites_epi)?.protocolo ?? "—";
}

function Documentos() {
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busca, setBusca] = useState("");
  const [periodoInicio, setPeriodoInicio] = useState(inicioAnoAtual);
  const [periodoFim, setPeriodoFim] = useState(hoje);

  const retiradasQuery = useQuery({
    queryKey: ["documentos-retiradas-concluidas"],
    queryFn: async () => {
      const pagina = 1000;
      const todas: RetiradaConcluida[] = [];
      for (let inicio = 0; ; inicio += pagina) {
        const { data, error } = await supabase
          .from("retiradas")
          .select("id, origem, data_retirada, colaborador_id, colaboradores(id, re, nome, funcao), obras(nome), aceites_epi:aceites_epi!aceites_epi_retirada_id_fkey(id, protocolo, registrado_em_servidor, aceite_invalidacoes(id)), contingencia_documentos(id, arquivo_nome, anexado_em), solicitacoes_epi:solicitacoes_epi!solicitacoes_epi_retirada_id_fkey(numero, tipo)")
          .eq("status", "CONCLUIDA")
          .order("data_retirada", { ascending: false })
          .range(inicio, inicio + pagina - 1);
        if (error) throw error;
        const lote = (data ?? []) as unknown as RetiradaConcluida[];
        todas.push(...lote);
        if (lote.length < pagina) break;
      }
      return todas;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const emitidosQuery = useQuery({
    queryKey: ["documentos-emitidos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("documentos_epi_emitidos")
        .select("id, protocolo, tipo, gerado_em, periodo_inicio, periodo_fim, colaboradores(nome, re)")
        .order("gerado_em", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: retiradas } = retiradasQuery;
  const { data: emitidos } = emitidosQuery;

  const colaboradores = useMemo(() => {
    const mapa = new Map<string, { id: string; nome: string; re: string; funcao: string | null; total: number; ultima: string }>();
    for (const retirada of retiradas ?? []) {
      const colaborador = retirada.colaboradores;
      if (!colaborador || !retiradaTemEvidencia(retirada)) continue;
      const atual = mapa.get(colaborador.id);
      if (atual) {
        atual.total += 1;
        if (retirada.data_retirada > atual.ultima) atual.ultima = retirada.data_retirada;
      } else {
        mapa.set(colaborador.id, {
          id: colaborador.id,
          nome: colaborador.nome,
          re: colaborador.re,
          funcao: colaborador.funcao,
          total: 1,
          ultima: retirada.data_retirada,
        });
      }
    }
    const termo = busca.trim().toLowerCase();
    return Array.from(mapa.values())
      .filter((item) => !termo || item.nome.toLowerCase().includes(termo) || item.re.toLowerCase().includes(termo))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [busca, retiradas]);

  const recentes = useMemo(
    () => (retiradas ?? []).filter(retiradaTemEvidencia).slice(0, 20),
    [retiradas],
  );

  const emitir = useMutation({
    mutationFn: async (entrada: { tipo: "COMPROVANTE_ACEITE" | "FICHA_CONSOLIDADA"; retiradaIds: string[]; inicio?: string; fim?: string }) =>
      emitirDocumentoEpi({
        tipo: entrada.tipo,
        retiradaIds: entrada.retiradaIds,
        periodoInicio: entrada.inicio ?? null,
        periodoFim: entrada.fim ?? null,
      }),
    onSuccess: async (documento) => {
      await queryClient.invalidateQueries({ queryKey: ["documentos-emitidos"] });
      toast.success("Documento emitido e registrado na auditoria.");
      navigate({ to: "/documentos/emitidos/$documentoId", params: { documentoId: documento.documento_id } });
    },
    onError: (erro) => toast.error(erro instanceof Error ? erro.message : "Não foi possível emitir o documento."),
  });

  async function gerarFicha(colaboradorId: string) {
    if (!periodoInicio || !periodoFim) {
      toast.error("Informe o período inicial e final.");
      return;
    }
    if (periodoInicio > periodoFim) {
      toast.error("A data inicial não pode ser posterior à data final.");
      return;
    }

    const inicio = new Date(`${periodoInicio}T00:00:00`);
    const fim = new Date(`${periodoFim}T23:59:59.999`);
    const ids = (retiradas ?? [])
      .filter((retirada) =>
        retirada.colaborador_id === colaboradorId &&
        retiradaTemEvidencia(retirada) &&
        new Date(retirada.data_retirada) >= inicio &&
        new Date(retirada.data_retirada) <= fim,
      )
      .sort((a, b) => a.data_retirada.localeCompare(b.data_retirada))
      .map((retirada) => retirada.id);

    if (ids.length === 0) {
      toast.error("Nenhuma entrega com evidência foi encontrada nesse período.");
      return;
    }
    emitir.mutate({ tipo: "FICHA_CONSOLIDADA", retiradaIds: ids, inicio: periodoInicio, fim: periodoFim });
    return;
  }

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Documentos</h1>
        <p className="text-sm text-muted-foreground">
          Gere comprovantes e fichas a partir das evidências preservadas: biometria no fluxo digital ou ficha física assinada na contingência.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-panel">
        <div className="flex items-start gap-3">
          <FileCheck2 className="mt-0.5 size-5 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground">Ficha de EPI consolidada</h2>
            <p className="text-sm text-muted-foreground">Selecione o período e gere uma ficha com todas as entregas que possuem evidência válida.</p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_170px_170px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Buscar colaborador ou R.E." value={busca} onChange={(event) => setBusca(event.target.value)} />
          </div>
          <Input aria-label="Data inicial" type="date" value={periodoInicio} onChange={(event) => setPeriodoInicio(event.target.value)} />
          <Input aria-label="Data final" type="date" value={periodoFim} onChange={(event) => setPeriodoFim(event.target.value)} />
        </div>

        <div className="overflow-hidden rounded-lg border">
          <div className="max-h-80 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/90 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
                <tr><th className="px-4 py-3">Colaborador</th><th className="px-4 py-3">Função</th><th className="px-4 py-3">Entregas</th><th className="px-4 py-3 text-right">Ação</th></tr>
              </thead>
              <tbody>
                <QueryTableState columns={4} query={retiradasQuery} empty={colaboradores.length === 0} filtered={Boolean(busca.trim())} />
                {(retiradasQuery.isSuccess ? colaboradores : []).map((colaborador) => (
                  <tr key={colaborador.id} className="border-t">
                    <td className="px-4 py-3"><p className="font-medium text-foreground">{colaborador.nome}</p><p className="text-xs text-muted-foreground">R.E. {colaborador.re}</p></td>
                    <td className="px-4 py-3">{colaborador.funcao ?? "—"}</td>
                    <td className="px-4 py-3">{colaborador.total}</td>
                    <td className="px-4 py-3 text-right"><Button size="sm" onClick={() => gerarFicha(colaborador.id)} disabled={emitir.isPending}>Gerar ficha</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-panel">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 size-5 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground">Comprovantes individuais</h2>
            <p className="text-sm text-muted-foreground">Emita um comprovante para uma retirada com biometria ou ficha física de contingência.</p>
          </div>
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr><th className="px-4 py-3">Data</th><th className="px-4 py-3">Colaborador</th><th className="px-4 py-3">Obra</th><th className="px-4 py-3">Evidência</th><th className="px-4 py-3 text-right">Ação</th></tr>
            </thead>
            <tbody>
              <QueryTableState columns={5} query={retiradasQuery} empty={recentes.length === 0} />
              {(retiradasQuery.isSuccess ? recentes : []).map((retirada) => (
                <tr key={retirada.id} className="border-t">
                  <td className="whitespace-nowrap px-4 py-3">{new Date(retirada.data_retirada).toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3"><p className="font-medium">{retirada.colaboradores?.nome ?? "—"}</p><p className="text-xs text-muted-foreground">R.E. {retirada.colaboradores?.re ?? "—"}</p></td>
                  <td className="px-4 py-3">{retirada.obras?.nome ?? "—"}</td>
                  <td className="px-4 py-3"><p className="font-mono text-xs">{protocoloEvidencia(retirada)}</p><p className="mt-1 text-xs text-muted-foreground">{retirada.origem === "CONTINGENCIA" ? "Ficha física assinada" : "Aceite biométrico"}</p></td>
                  <td className="px-4 py-3 text-right"><Button size="sm" variant="outline" onClick={() => emitir.mutate({ tipo: "COMPROVANTE_ACEITE", retiradaIds: [retirada.id] })} disabled={emitir.isPending}>Gerar comprovante</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-panel">
        <div className="flex items-start gap-3">
          <History className="mt-0.5 size-5 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground">Emissões recentes</h2>
            <p className="text-sm text-muted-foreground">Documentos já registrados podem ser reabertos e impressos novamente sem criar uma nova evidência.</p>
          </div>
        </div>
        <QueryState query={emitidosQuery} empty={(emitidos ?? []).length === 0} />
        {emitidosQuery.isSuccess && (emitidos ?? []).length > 0 && (
          <div className="grid gap-3 md:grid-cols-2">
            {(emitidos ?? []).map((doc) => (
              <Link key={doc.id} to="/documentos/emitidos/$documentoId" params={{ documentoId: doc.id }} className="rounded-lg border p-4 transition-colors hover:bg-muted/40">
                <div className="flex items-start justify-between gap-3"><div><p className="font-medium text-foreground">{rotuloTipoDocumento(doc.tipo as "COMPROVANTE_ACEITE" | "FICHA_CONSOLIDADA")}</p><p className="mt-1 text-sm">{doc.colaboradores?.nome ?? "—"} · R.E. {doc.colaboradores?.re ?? "—"}</p></div><span className="text-xs text-muted-foreground">{new Date(doc.gerado_em).toLocaleDateString("pt-BR")}</span></div>
                <p className="mt-2 break-all font-mono text-xs text-muted-foreground">{doc.protocolo}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
