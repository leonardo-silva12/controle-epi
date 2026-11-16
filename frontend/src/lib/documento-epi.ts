export const TAMANHO_MAXIMO_PDF = 20 * 1024 * 1024;

function normalizarLiteralPdf(valor: string) {
  return valor
    .replace(/\\([()\\])/g, "$1")
    .replace(/\\n/g, " ")
    .replace(/\\r/g, " ")
    .trim();
}

/**
 * Extrai o R.E. das fichas de EPI geradas pelo fluxo atual da MCM.
 * A ficha contém textos PDF literais como `(R.E.) Tj` e, logo depois,
 * o valor numérico do registro. Se o padrão não for encontrado, retorna null
 * e o arquivo fica pendente para conferência em vez de ser associado por suposição.
 */
export async function extrairReDaFicha(file: File): Promise<string | null> {
  const buffer = await file.arrayBuffer();
  const texto = new TextDecoder("latin1").decode(buffer);
  const marcador = texto.search(/\(R\.?E\.?\)\s*Tj/i);
  if (marcador < 0) return null;

  const trecho = texto.slice(marcador, marcador + 1600);
  const literais = Array.from(trecho.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)).map((match) =>
    normalizarLiteralPdf(match[1] ?? ""),
  );

  const indiceRe = literais.findIndex((valor) => valor.replace(/\s/g, "").toUpperCase() === "R.E.");
  const inicio = indiceRe >= 0 ? indiceRe + 1 : 0;

  for (const valor of literais.slice(inicio, inicio + 8)) {
    const somenteDigitos = valor.replace(/\D/g, "");
    if (/^\d{3,15}$/.test(somenteDigitos)) return somenteDigitos;
  }

  return null;
}

export async function sha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function gerarProtocoloEpi(referencia: string) {
  const periodo = referencia.slice(0, 7).replace("-", "");
  const aleatorio = crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
  return `MCM-EPI-${periodo}-${aleatorio}`;
}

export function formatarTamanho(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
