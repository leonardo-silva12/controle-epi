export const MOTIVOS_INVALIDACAO = [
  { value: "COLABORADOR_INCORRETO", label: "Colaborador incorreto" },
  { value: "EPI_INCORRETO", label: "EPI incorreto" },
  { value: "QUANTIDADE_INCORRETA", label: "Quantidade incorreta" },
  { value: "RETIRADA_DUPLICADA", label: "Retirada duplicada" },
  { value: "ASSINATURA_INADEQUADA", label: "Assinatura inadequada" },
  { value: "ERRO_OPERACIONAL", label: "Erro operacional" },
  { value: "OUTRO", label: "Outro" },
] as const;

export type MotivoInvalidacao = (typeof MOTIVOS_INVALIDACAO)[number]["value"];

export function rotuloMotivoInvalidacao(codigo: string) {
  return MOTIVOS_INVALIDACAO.find((item) => item.value === codigo)?.label ?? codigo.replaceAll("_", " ");
}
