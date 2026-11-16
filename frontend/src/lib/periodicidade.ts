export type StatusPeriodicidade =
  | "PRIMEIRA_RETIRADA"
  | "DENTRO_PRAZO"
  | "ANTECIPADA"
  | "SEM_REGRA";

export type ControlePeriodicidade = {
  status: StatusPeriodicidade;
  severidade_aplicada: number | null;
  periodicidade_dias: number | null;
  retirada_anterior_em: string | null;
  retirada_permitida_em: string | null;
  dias_antecipacao: number | null;
  motivo: string | null;
};

export function controleUnico(
  valor: ControlePeriodicidade | ControlePeriodicidade[] | null | undefined,
): ControlePeriodicidade | null {
  if (!valor) return null;
  return Array.isArray(valor) ? valor[0] ?? null : valor;
}

export function rotuloPeriodicidade(status: StatusPeriodicidade | null | undefined) {
  switch (status) {
    case "PRIMEIRA_RETIRADA":
      return "Primeira retirada";
    case "DENTRO_PRAZO":
      return "Dentro do prazo";
    case "ANTECIPADA":
      return "Antecipada";
    case "SEM_REGRA":
    default:
      return "Sem regra";
  }
}

export function classePeriodicidade(status: StatusPeriodicidade | null | undefined) {
  switch (status) {
    case "DENTRO_PRAZO":
      return "bg-success/10 text-success";
    case "ANTECIPADA":
      return "bg-destructive/10 text-destructive";
    case "PRIMEIRA_RETIRADA":
      return "bg-primary/10 text-primary";
    case "SEM_REGRA":
    default:
      return "bg-warning/15 text-warning-foreground";
  }
}

export function descricaoSemRegra(motivo: string | null | undefined) {
  switch (motivo) {
    case "OBRA_SEM_SEVERIDADE":
      return "Defina a severidade da obra.";
    case "CODIGO_AUSENTE":
      return "Item sem código cadastrado.";
    case "EPI_SEM_PERIODICIDADE":
      return "EPI sem periodicidade cadastrada.";
    default:
      return "Regra de periodicidade não encontrada.";
  }
}

export function resumoControleRetirada(
  controles: Array<ControlePeriodicidade | ControlePeriodicidade[] | null | undefined>,
): StatusPeriodicidade {
  const itens = controles.map(controleUnico).filter((item): item is ControlePeriodicidade => Boolean(item));
  if (itens.length === 0 || itens.some((item) => item.status === "SEM_REGRA")) return "SEM_REGRA";
  if (itens.some((item) => item.status === "ANTECIPADA")) return "ANTECIPADA";
  if (itens.every((item) => item.status === "PRIMEIRA_RETIRADA")) return "PRIMEIRA_RETIRADA";
  return "DENTRO_PRAZO";
}

export const SEVERIDADES = [
  { valor: 1, rotulo: "1 · Ambiente agressivo" },
  { valor: 2, rotulo: "2 · Ambiente hostil" },
  { valor: 3, rotulo: "3 · Ambiente moderado" },
  { valor: 4, rotulo: "4 · Ambiente ameno" },
  { valor: 5, rotulo: "5 · Ambiente protegido" },
] as const;

export function rotuloSeveridade(valor: number | null | undefined) {
  return SEVERIDADES.find((item) => item.valor === valor)?.rotulo ?? "Não definida";
}
