type OperationState = { isPending: boolean; isError: boolean };

export function OperationFeedback({ operation, pending }: { operation: OperationState; pending: string }) {
  if (operation.isPending) return <p role="status" aria-atomic="true" className="text-sm text-muted-foreground">{pending} Aguarde a resposta.</p>;
  if (operation.isError) return <p role="alert" className="text-sm text-destructive">Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente.</p>;
  return null;
}