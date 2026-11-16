import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { OperationalListContext, OperationalTable } from "@/components/operational-list";
import { QueryTableState } from "@/components/query-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { rotuloOrigemRetirada, type OrigemRetirada } from "@/lib/origem-retirada";
import {
  classePeriodicidade,
  resumoControleRetirada,
  rotuloPeriodicidade,
  type ControlePeriodicidade,
} from "@/lib/periodicidade";

export const Route = createFileRoute("/_authenticated/retiradas/")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Retiradas · Central de EPIs MCM" },
      { property: "og:description", content: "Histórico de retiradas de EPI concluídas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Retiradas · Central de EPIs MCM" },
      { name: "description", content: "Histórico de retiradas de EPI concluídas." },
    ],
  }),
  component: Retiradas,
});

type RetiradaLista = {
  id: string;
  sigob_id: string | null;
  origem: OrigemRetirada;
  data_retirada: string;
  status: "CONCLUIDA";
  obras: { id: string; nome: string } | null;
  colaboradores: { id: string; re: string; nome: string; funcao: string | null; cc: string | null } | null;
  retirada_itens: Array<{
    id: string;
    codigo_item: string | null;
    descricao_item: string;
    ca: string | null;
    quantidade: number;
    unidade: string | null;
    retirada_item_controle: ControlePeriodicidade | ControlePeriodicidade[] | null;
  }>;
};

function Retiradas() {
  const { data: sessao } = useSessao();
  const [busca, setBusca] = useState("");

  const retiradasQuery = useQuery<RetiradaLista[]>({
    queryKey: ["retiradas-historico", sessao?.userId],
    enabled: Boolean(sessao),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("retiradas")
        .select(
          "id, sigob_id, origem, data_retirada, status, obras(id, nome), colaboradores(id, re, nome, funcao, cc), retirada_itens(id, codigo_item, descricao_item, ca, quantidade, unidade, retirada_item_controle(status, severidade_aplicada, periodicidade_dias, retirada_anterior_em, retirada_permitida_em, dias_antecipacao, motivo))",
        )
        .eq("status", "CONCLUIDA")
        .order("data_retirada", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as RetiradaLista[];
    },
  });

  const { data: retiradas } = retiradasQuery;

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return retiradas ?? [];
    return (retiradas ?? []).filter((retirada) => {
      const colaborador = retirada.colaboradores;
      const obra = retirada.obras;
      return [
        colaborador?.nome,
        colaborador?.re,
        obra?.nome,
        retirada.sigob_id,
        rotuloOrigemRetirada(retirada.origem, retirada.sigob_id),
        ...retirada.retirada_itens.flatMap((item) => [item.descricao_item, item.ca]),
      ]
        .filter(Boolean)
        .some((valor) => String(valor).toLowerCase().includes(termo));
    });
  }, [busca, retiradas]);

  if (sessao?.perfil === "TST") return <Navigate to="/solicitacoes" replace />;
  if (sessao?.perfil === "GESTOR_OBRA") return <Navigate to="/dashboard" replace />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Histórico de retiradas</h1>
        <p className="text-sm text-muted-foreground">
          {sessao?.perfil === "ALMOXARIFE"
            ? "Consulte as entregas concluídas das obras vinculadas ao seu acesso."
            : "Consulte as retiradas concluídas e a origem de cada registro."}
        </p>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-panel">
        <label htmlFor="busca-retiradas" className="mb-2 block text-xs font-medium text-muted-foreground">Buscar retiradas</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="busca-retiradas" className="pl-9"
            placeholder="Buscar por colaborador, R.E., obra, EPI, CA ou origem"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>
        <div className="mt-3"><OperationalListContext status={retiradasQuery.status} loaded={retiradas?.length ?? 0} shown={filtradas.length} limit={500} filtered={Boolean(busca.trim())} /></div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <OperationalTable>
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Colaborador</th>
                <th className="px-4 py-3">Obra</th>
                <th className="px-4 py-3">Itens</th>
                <th className="px-4 py-3">Prazo</th>
                <th className="px-4 py-3">Origem</th>
                <th className="px-4 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              <QueryTableState columns={7} query={retiradasQuery} empty={filtradas.length === 0} filtered={Boolean(busca.trim())} />
              {(retiradasQuery.isSuccess ? filtradas : []).map((retirada) => {
                const prazo = resumoControleRetirada(retirada.retirada_itens.map((item) => item.retirada_item_controle));
                return (
                  <tr key={retirada.id} className="border-t align-top">
                    <td data-label="Data" className="whitespace-nowrap px-4 py-3">{new Date(retirada.data_retirada).toLocaleString("pt-BR")}</td>
                    <td data-label="Colaborador" className="px-4 py-3">
                      <p className="font-medium text-foreground">{retirada.colaboradores?.nome ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">R.E. {retirada.colaboradores?.re ?? "—"}</p>
                    </td>
                    <td data-label="Obra" className="px-4 py-3">{retirada.obras?.nome ?? "—"}</td>
                    <td data-label="Itens" className="px-4 py-3">
                      <span className="font-medium">{retirada.retirada_itens.length}</span>
                      <span className="text-muted-foreground"> item(ns)</span>
                      {retirada.retirada_itens[0] && (
                        <p className="mt-1 max-w-64 truncate text-xs text-muted-foreground">{retirada.retirada_itens[0].descricao_item}{retirada.retirada_itens[0].ca ? ` · CA ${retirada.retirada_itens[0].ca}` : ""}</p>
                      )}
                    </td>
                    <td data-label="Prazo" className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${classePeriodicidade(prazo)}`}>
                        {rotuloPeriodicidade(prazo)}
                      </span>
                    </td>
                    <td data-label="Origem" className="px-4 py-3 text-muted-foreground">
                      {rotuloOrigemRetirada(retirada.origem, retirada.sigob_id)}
                    </td>
                    <td data-label="Ação" className="px-4 py-3 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/retiradas/$retiradaId" params={{ retiradaId: retirada.id }}>Visualizar</Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </OperationalTable>
      </div>
    </div>
  );
}
