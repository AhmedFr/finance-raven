const formatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatCents(amount: number): string {
  return formatter.format(Number.isFinite(amount) ? amount : 0);
}
