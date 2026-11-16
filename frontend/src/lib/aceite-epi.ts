export const TERMO_ACEITE_EPI =
  "Declaro que recebi os Equipamentos de Proteção Individual (EPIs) acima relacionados, nas quantidades informadas, e confirmo que esta relação corresponde à entrega realizada.";

export const TERMO_ACEITE_EPI_VERSAO = "EPI_RECEBIMENTO_V1";

export async function sha256Blob(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function formatarQuantidade(valor: number | string, unidade?: string | null) {
  const numero = typeof valor === "number" ? valor : Number(valor);
  const quantidade = Number.isFinite(numero)
    ? numero.toLocaleString("pt-BR", { maximumFractionDigits: 3 })
    : String(valor);
  return unidade ? `${quantidade} ${unidade}` : quantidade;
}
