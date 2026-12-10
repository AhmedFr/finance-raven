const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s/g, "\\s");

export const eurRe = (value: number): RegExp =>
  new RegExp(escapeRe(new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value)));
