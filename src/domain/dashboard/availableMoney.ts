import type { AvailableInput, AvailableMoney } from "./dashboard.types";
import { fromCents, toCents } from "../caisses/cents";

export function availableMoney(input: AvailableInput): AvailableMoney {
  const total = toCents(input.accountsTotal);
  const taxes = toCents(input.taxesDue);
  if (!input.caissesSetUp) {
    return { accountsTotal: fromCents(total), reserved: fromCents(taxes), allocated: 0, available: fromCents(total - taxes) };
  }
  let reserve = 0;
  let allocated = 0;
  for (const [id, balance] of Object.entries(input.envelopeBalances)) {
    if (id === input.reserveEnvelopeId) reserve = toCents(balance);
    else allocated += toCents(balance);
  }
  const reserved = Math.max(reserve, taxes);
  return {
    accountsTotal: fromCents(total),
    reserved: fromCents(reserved),
    allocated: fromCents(allocated),
    available: fromCents(total - reserved - allocated),
  };
}
