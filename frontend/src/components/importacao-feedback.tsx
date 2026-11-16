import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react";

export type ResultadoImportacao = { enviados: number };

// Presentation only: a global return is not a per-row receipt or a rollback guarantee.
export function estadoImportacao(status: "idle" | "pending" | "error" | "success") {
  return status === "error" ? "INDETERMINADO" : status === "success" ? "CONFIRMACAO_GLOBAL" : status === "pending" ? "PROCESSANDO" : "SEM_RESULTADO";
}

export function ImportacaoFeedback({ status, resultado }: {
  status: "idle" | "pending" | "error" | "success";
  resultado: ResultadoImportacao | null;
}) {
  const estado = estadoImportacao(status);
  if (estado === "SEM_RESULTADO") return null;
  const Icon = estado === "PROCESSANDO" ? LoaderCircle : estado === "INDETERMINADO" ? AlertCircle : CheckCircle2;
  return <div role={estado === "INDETERMINADO" ? "alert" : "status"} aria-atomic="true" className="mt-4 flex min-w-0 items-start gap-3 border-l-2 border-primary bg-muted/40 p-3 text-sm">
    <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${estado === "PROCESSANDO" ? "motion-safe:animate-spin" : ""}`} />
    <div className="min-w-0 space-y-1 break-words">
      {estado === "PROCESSANDO" && <>
        <p className="font-semibold">Importação em andamento</p>
        <p>Aguarde a confirmação. A leitura da planilha não comprova a gravação dos cadastros.</p>
      </>}
      {estado === "INDETERMINADO" && <>
        <p className="font-semibold">Resultado da importação indeterminado</p>
        <p>Não foi possível confirmar o resultado completo da importação. Confira os cadastros existentes antes de repetir o procedimento.</p>
        <p className="text-muted-foreground">Obras ou colaboradores podem ter sido gravados. Não há confirmação de reversão nem informação sobre quais operações foram concluídas.</p>
      </>}
      {estado === "CONFIRMACAO_GLOBAL" && resultado && <>
        <p className="font-semibold">Envio confirmado globalmente</p>
        <p>{resultado.enviados} registro(s) enviado(s) para criação ou atualização; a operação retornou sem erro.</p>
        <p>Somente linhas importáveis são enviadas. Linhas não importáveis ou ignoradas não estão incluídas neste resultado.</p>
        <p className="text-muted-foreground">A confirmação é global, sem resultado por colaborador ou contagem de obras criadas. Linhas ignoradas antes da prévia não estão incluídas. Este resultado não comprova sincronização com o Apdata.</p>
      </>}
    </div>
  </div>;
}