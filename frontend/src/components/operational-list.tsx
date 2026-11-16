import type { ReactNode } from "react";

export function contextoListagem(status: "pending" | "error" | "success", carregados: number, exibidos: number, limite: number) {
  if (status !== "success") return undefined;
  return { carregados, exibidos, limite, limiteAtingido: carregados >= limite };
}

export function OperationalListContext({ status, loaded, shown, limit, filtered }: {
  status: "pending" | "error" | "success";
  loaded: number;
  shown: number;
  limit: number;
  filtered: boolean;
}) {
  const contexto = contextoListagem(status, loaded, shown, limit);
  return <div className="space-y-1 text-xs text-muted-foreground">
    <p>A busca e os filtros consideram apenas os registros carregados nesta listagem.</p>
    {contexto && <>
      <p role="status">{contexto.carregados.toLocaleString("pt-BR")} registros carregados · Exibindo {contexto.exibidos.toLocaleString("pt-BR")} registros da consulta atual{filtered ? " · Filtros aplicados" : ""}.</p>
      {contexto.limiteAtingido && <p role="status">A listagem atingiu o limite de {contexto.limite.toLocaleString("pt-BR")} registros carregados. Podem existir outros registros não exibidos.</p>}
    </>}
  </div>;
}

// One table and one set of actions: mobile restacks the existing cells instead of duplicating rows.
export function OperationalTable({ children }: { children: ReactNode }) {
  return <div className="operational-table overflow-x-auto">
    <style>{`
      .operational-table table { min-width: 900px; }
      .operational-table td { overflow-wrap: anywhere; }
      .operational-table td:nth-child(2), .operational-table td:nth-child(3) { min-width: 150px; }
      .operational-table td:nth-last-child(2), .operational-table td:nth-last-child(3) { min-width: 110px; }
      @media (max-width: 767px) {
        .operational-table { overflow-x: visible; }
        .operational-table table { display: block; min-width: 0; width: 100%; }
        .operational-table thead { display: none; }
        .operational-table tbody { display: grid; width: 100%; }
        .operational-table tr { display: grid; grid-template-columns: minmax(0,1fr); padding: 12px; gap: 8px; }
        .operational-table td { display: block; padding: 0; min-width: 0; white-space: normal; text-align: left; }
        .operational-table td:nth-child(n) { min-width: 0; }
        .operational-table td[data-label]::before { content: attr(data-label); display: block; font-size: 11px; color: var(--muted-foreground); margin-bottom: 3px; }
        .operational-table td p { max-width: 100%; white-space: normal; overflow: visible; }
        .operational-table td:last-child { padding-top: 4px; }
      }
    `}</style>
    {children}
  </div>;
}