import type { Source } from "../../../domain/model.types";
import type { ProjectionDraft, ProjectionValues } from "./projection.types";
import { toNullableNumber } from "../../../lib/numbers";

export function initialDraft(sources: Source[], defaultDate: string, lags: Record<string, 0 | 1>): ProjectionDraft {
  const first = sources[0];
  return {
    sourceId: first?.id ?? "", from: defaultDate, to: "", amount: "",
    currency: first?.currency ?? "EUR", lag: first ? lags[first.id] ?? 0 : 0,
  };
}

export function draftToValues(d: ProjectionDraft): ProjectionValues | { error: string } {
  const amount = toNullableNumber(d.amount);
  if (!d.sourceId) return { error: "Choisis une source." };
  if (!d.from) return { error: "Indique la date de début." };
  if (amount == null || amount <= 0) return { error: "Indique un montant mensuel supérieur à 0." };
  if (d.to && d.to < d.from) return { error: "La date de fin ne peut pas précéder la date de début." };
  return {
    sourceId: d.sourceId,
    lag: d.lag,
    segment: { from: d.from, to: d.to || null, monthlyAmount: amount, currency: d.currency },
  };
}
