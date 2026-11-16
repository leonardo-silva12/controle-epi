export type OrigemRetirada = "SIMULADO" | "SIGOB" | "SOLICITACAO" | "CONTINGENCIA";

export function rotuloOrigemRetirada(origem: OrigemRetirada | string, sigobId?: string | null) {
  switch (origem) {
    case "SIGOB":
      return sigobId ? `SIGOB ${sigobId}` : "SIGOB";
    case "SOLICITACAO":
      return "Solicitação digital";
    case "CONTINGENCIA":
      return "Contingência manual";
    case "SIMULADO":
      return "Registro de teste legado";
    default:
      return origem;
  }
}
