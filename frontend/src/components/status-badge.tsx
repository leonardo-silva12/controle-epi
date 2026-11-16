const ROTULOS: Record<string, string> = {
  RASCUNHO: "Rascunho",
  ATIVO: "Ativo",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
  AGUARDANDO_ALMOXARIFE: "Aguardando almoxarife",
  AGUARDANDO_COLABORADOR: "Aguardando colaborador",
  DIVERGENCIA: "Divergência",
  EXPIRADO: "Expirado",
  AGUARDANDO_ACEITE: "Aguardando aceite",
  CONCLUIDA: "Concluída",
  ACEITE_INVALIDADO: "Aceite invalidado",
};

const CORES: Record<string, string> = {
  RASCUNHO: "bg-muted text-muted-foreground",
  ATIVO: "bg-accent text-primary",
  CONCLUIDO: "bg-success/15 text-success",
  CANCELADO: "bg-muted text-muted-foreground",
  AGUARDANDO_ALMOXARIFE: "bg-warning/20 text-warning-foreground",
  AGUARDANDO_COLABORADOR: "bg-accent text-primary",
  DIVERGENCIA: "bg-destructive/15 text-destructive",
  EXPIRADO: "bg-destructive/10 text-destructive",
  AGUARDANDO_ACEITE: "bg-warning/20 text-warning-foreground",
  CONCLUIDA: "bg-success/15 text-success",
  ACEITE_INVALIDADO: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        CORES[status] ?? "bg-muted text-muted-foreground"
      }`}
    >
      {ROTULOS[status] ?? status}
    </span>
  );
}
