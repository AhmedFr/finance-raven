import type { Subscription } from "../../../domain/expenses/expenses.types";
import { activePrice, formatPrice, upcomingChanges } from "../../../domain/expenses";
import { formatDay } from "../../../domain/format/format";
import { isEnded } from "../subscriptionSort";

export interface SubscriptionSummary {
  priceText: string;
  planLabel: string | null;
  nextText: string | null;
  ended: boolean;
}

export function summarizeSubscription(sub: Subscription, today: string): SubscriptionSummary {
  const ended = isEnded(sub, today);
  const first = sub.prices[0];
  const shown = activePrice(sub, today) ?? sub.prices.filter((p) => p.from <= today).at(-1) ?? first;
  const notStarted = first.from > today;
  const change = upcomingChanges([sub], today).find((c) => c.kind === "cancel" || c.previous !== null);
  let nextText: string | null = null;
  if (change?.kind === "price") nextText = `Passe à ${formatPrice(change.next)} le ${formatDay(change.date)}`;
  if (change?.kind === "cancel") nextText = `Fin le ${formatDay(change.date)}`;
  return {
    priceText: notStarted ? `Commence le ${formatDay(first.from)}` : formatPrice(shown),
    planLabel: notStarted ? first.planLabel : shown.planLabel,
    nextText,
    ended,
  };
}
