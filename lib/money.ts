// Valores monetários são sempre armazenados em centavos (inteiro).

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/**
 * Converte um valor digitado em reais para centavos.
 * Aceita "10", "10,00", "10.00" e "1.234,56".
 */
export function parseBRLToCents(input: string): number | null {
  const raw = input.trim().replace(/^R\$\s*/i, "");
  if (!raw) return null;

  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;

  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;

  return Math.round(value * 100);
}

export function centsToBRLInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
