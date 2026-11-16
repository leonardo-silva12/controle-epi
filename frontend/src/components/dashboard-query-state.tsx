import type { ComponentProps } from "react";
import { QueryState } from "@/components/query-state";

export function dadosFinanceiros<T>(query: { status: "pending" | "error" | "success"; data: T | undefined }): T | undefined {
  return query.status === "success" ? query.data : undefined;
}

export function DashboardQueryState({ query, empty = false, emptyMessage = "Nenhuma movimentação encontrada para o período selecionado." }: {
  query: ComponentProps<typeof QueryState>["query"];
  empty?: boolean;
  emptyMessage?: string;
}) {
  if (query.status === "success") {
    return empty ? <p role="status" className="flex min-h-52 items-center justify-center px-4 py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p> : null;
  }
  return <div className="min-h-52">
    {query.status === "error" && <p className="px-4 pt-4 text-center text-sm font-medium text-foreground">Indicadores deste bloco indisponíveis.</p>}
    <QueryState query={query} />
  </div>;
}