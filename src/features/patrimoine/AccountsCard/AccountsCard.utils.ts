import type { AccountLine } from "../../../domain/networth";
import type { Currency } from "../../../domain/model.types";

export interface LineAmount {
  main: string;
  sub: string | null;
}

export function lineAmount(
  line: AccountLine,
  money: (x: number, c: Currency) => string,
  eur: (x: number) => string,
  day: (iso: string) => string,
): LineAmount {
  if (line.status === "missing_balance" || line.amount === null) return { main: "Solde inconnu", sub: null };
  const when = line.date ? `au ${day(line.date)}` : null;
  if (line.status === "missing_rate") return { main: "Taux manquant", sub: [money(line.amount, line.currency), when].filter(Boolean).join(" ") };
  const original = line.currency === "EUR" ? null : `${money(line.amount, line.currency)}`;
  return { main: eur(line.eur ?? 0), sub: [original, when].filter(Boolean).join(" ") || null };
}
