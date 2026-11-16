export type TelefoneAvaliado = {
  original: string;
  normalizado: string;
  valido: boolean;
};

/**
 * Normaliza um telefone brasileiro para o padrão de WhatsApp:
 * 55 + DDD (2 dígitos) + celular (9 dígitos) = 13 dígitos.
 * O valor original é sempre preservado.
 */
export function avaliarTelefone(valor: unknown): TelefoneAvaliado {
  const original = valor == null ? "" : String(valor).trim();
  let digitos = original.replace(/\D/g, "");

  if (digitos.startsWith("0") && digitos.length > 11) {
    digitos = digitos.replace(/^0+/, "");
  }
  if (digitos.length === 11) digitos = `55${digitos}`;

  const valido = /^55\d{2}9\d{8}$/.test(digitos);

  return { original, normalizado: valido ? digitos : digitos, valido };
}

export function formatarTelefone(valor: string | null | undefined): string {
  const t = avaliarTelefone(valor);
  if (!t.valido) return t.original || "—";
  const d = t.normalizado;
  return `+${d.slice(0, 2)} (${d.slice(2, 4)}) ${d.slice(4, 9)}-${d.slice(9)}`;
}
