import type { PriceInput } from "../../../store/appStore.types";
import type { PriceDraft } from "./PriceFields.types";
import { toNullableNumber } from "../../../lib/numbers";

export function priceDraftToInput(d: PriceDraft, dateError: string): PriceInput | { error: string } {
  const amount = toNullableNumber(d.amount);
  if (!d.from) return { error: dateError };
  if (amount == null || amount < 0) return { error: "Indique un montant valide." };
  return { from: d.from, amount, currency: d.currency, period: d.period, planLabel: d.planLabel.trim() || null };
}
