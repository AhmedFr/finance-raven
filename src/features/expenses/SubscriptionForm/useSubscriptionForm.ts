import { useState, type FormEvent } from "react";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import type { SubscriptionDraft, SubscriptionFormValues } from "./SubscriptionForm.types";
import { DEFAULT_CATEGORY_ID } from "../../../domain/expenses";
import { priceDraftToInput } from "../PriceFields";
import { DATE_ERROR, LABEL_ERROR } from "./SubscriptionForm.constants";

export function initialDraft(initial: Subscription | null, today: string): SubscriptionDraft {
  if (initial) {
    return {
      label: initial.label, scope: initial.scope, categoryId: initial.categoryId,
      planLabel: "", amount: "", currency: "EUR", period: "mensuel", from: today,
    };
  }
  return {
    label: "", scope: "pro", categoryId: DEFAULT_CATEGORY_ID,
    planLabel: "", amount: "", currency: "EUR", period: "mensuel", from: today,
  };
}

export function draftToValues(d: SubscriptionDraft, isNew: boolean): SubscriptionFormValues | { error: string } {
  const label = d.label.trim();
  if (!label) return { error: LABEL_ERROR };
  const base = { label, scope: d.scope, categoryId: d.categoryId };
  if (!isNew) return { ...base, price: null };
  const price = priceDraftToInput(d, DATE_ERROR);
  if ("error" in price) return price;
  return { ...base, price };
}

export function useSubscriptionForm({ initial, today, onSubmit }: { initial: Subscription | null; today: string; onSubmit: (v: SubscriptionFormValues) => void }) {
  const [draft, setDraft] = useState(() => initialDraft(initial, today));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof SubscriptionDraft>(key: K, value: SubscriptionDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const patch = (changes: Partial<SubscriptionDraft>) => setDraft((d) => ({ ...d, ...changes }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToValues(draft, initial === null);
    if ("error" in result) { setError(result.error); return; }
    onSubmit(result);
  };
  return { draft, set, patch, submit, error };
}
