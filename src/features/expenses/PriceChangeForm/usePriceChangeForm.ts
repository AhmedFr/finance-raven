import { useState, type FormEvent } from "react";
import type { Subscription, SubscriptionPrice } from "../../../domain/expenses/expenses.types";
import type { PriceChangeFormArgs } from "./PriceChangeForm.types";
import { activePrice, priceChangeAfterEnd } from "../../../domain/expenses";
import { addDaysIso, endOfMonthIso, monthIndexOfIso } from "../../../domain/dates/dates";
import { priceDraftToInput, type PriceDraft } from "../PriceFields";
import { AFTER_END_ERROR, DATE_ERROR } from "./PriceChangeForm.constants";

export const firstDayOfNextMonth = (today: string): string => addDaysIso(endOfMonthIso(monthIndexOfIso(today)), 1);

export function currentPriceOf(sub: Subscription, today: string): SubscriptionPrice {
  return activePrice(sub, today) ?? sub.prices.filter((p) => p.from <= today).at(-1) ?? sub.prices[0];
}

export function initialDraft(current: SubscriptionPrice, today: string): PriceDraft {
  return { planLabel: "", amount: "", currency: current.currency, period: current.period, from: firstDayOfNextMonth(today) };
}

export function usePriceChangeForm({ current, today, endDate, onSubmit }: PriceChangeFormArgs) {
  const [draft, setDraft] = useState(() => initialDraft(current, today));
  const [error, setError] = useState<string | null>(null);
  const afterEnd = priceChangeAfterEnd({ endDate }, draft.from);
  const set = <K extends keyof PriceDraft>(key: K, value: PriceDraft[K]) => { setError(null); setDraft((d) => ({ ...d, [key]: value })); };
  const patch = (changes: Partial<PriceDraft>) => { setError(null); setDraft((d) => ({ ...d, ...changes })); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = priceDraftToInput(draft, DATE_ERROR);
    if ("error" in result) { setError(result.error); return; }
    if (priceChangeAfterEnd({ endDate }, result.from)) { setError(AFTER_END_ERROR); return; }
    setError(null);
    onSubmit(result);
  };
  return { draft, set, patch, submit, error, afterEnd };
}
