import { AlertCircle, LockKeyhole, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type ReadQuery = {
  status: "pending" | "error" | "success";
  error: unknown;
  isFetching: boolean;
  refetch: () => Promise<unknown>;
};

function acessoNegado(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const details = error as { code?: unknown; status?: unknown; statusCode?: unknown };
  return details.code === "42501" || details.status === 403 || details.statusCode === 403;
}

type QueryStateProps = {
  query: ReadQuery;
  empty?: boolean;
  filtered?: boolean;
};

// Query errors take precedence over any cached rows. Never show raw server errors.
export function QueryState({ query, empty = false, filtered = false }: QueryStateProps) {
  if (query.status === "pending") {
    return (
      <div role="status" className="space-y-3 px-4 py-8 text-sm text-muted-foreground">
        <span>Carregando informações...</span>
        <div aria-hidden="true" className="space-y-3">
          {[0, 1, 2].map((row) => <Skeleton key={row} className="h-8 w-full motion-reduce:animate-none" />)}
        </div>
      </div>
    );
  }
  if (query.status === "error") {
    const forbidden = acessoNegado(query.error);
    const Icon = forbidden ? LockKeyhole : AlertCircle;
    return (
      <div role="alert" className="flex min-w-0 flex-col items-center gap-3 px-4 py-8 text-center text-sm">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-destructive" />
        <p className="max-w-lg break-words text-foreground">
          {forbidden ? "Seu perfil não possui permissão para acessar estas informações." : "Não foi possível carregar as informações. Tente novamente."}
        </p>
        {!forbidden && <Button type="button" variant="outline" disabled={query.isFetching} onClick={() => { void query.refetch(); }}>
          <RefreshCw aria-hidden="true" className={query.isFetching ? "motion-safe:animate-spin" : ""} />
          {query.isFetching ? "Tentando novamente..." : "Tentar novamente"}
        </Button>}
      </div>
    );
  }
  if (!empty) return null;
  return <p role="status" className="px-4 py-8 text-center text-sm text-muted-foreground">
    {filtered ? "Nenhum resultado encontrado para os filtros selecionados." : "Nenhum registro encontrado."}
  </p>;
}

export function QueryTableState({ columns, ...props }: QueryStateProps & { columns: number }) {
  if (props.query.status === "success" && !props.empty) return null;
  return <tr><td colSpan={columns}><QueryState {...props} /></td></tr>;
}