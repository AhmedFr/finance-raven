export function parseAmount(text: string): number {
  const cleaned = text
    .replace(/[−–]/g, "-")
    .replace(/[^\d,.-]/g, "")
    .replace(",", ".");
  const value = Number(cleaned);
  if (Number.isNaN(value)) throw new Error(`No amount in "${text}"`);
  return value;
}

export const sameCents = (a: number, b: number): boolean => Math.round(a * 100) === Math.round(b * 100);
