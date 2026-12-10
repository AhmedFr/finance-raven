import { useState, type FormEvent } from "react";
import type { Purchase } from "../../../domain/expenses/expenses.types";
import type { PurchaseInput } from "../../../store/appStore.types";
import type { PurchaseDraft, PurchaseFormProps } from "./PurchaseForm.types";
import { DEFAULT_CATEGORY_ID } from "../../../domain/expenses/expenses.constants";
import { toNullableNumber } from "../../../lib/numbers";

export function initialDraft(initial: Purchase | null, defaultDate: string): PurchaseDraft {
  if (initial) {
    return {
      date: initial.date, label: initial.label, amount: String(initial.amount), currency: initial.currency,
      scope: initial.scope, categoryId: initial.categoryId, notes: initial.notes,
    };
  }
  return { date: defaultDate, label: "", amount: "", currency: "EUR", scope: "pro", categoryId: DEFAULT_CATEGORY_ID, notes: "" };
}

export function draftToValues(d: PurchaseDraft): PurchaseInput | { error: string } {
  const amount = toNullableNumber(d.amount);
  if (!d.date) return { error: "Indique la date d'achat." };
  if (amount == null || amount < 0) return { error: "Indique un montant valide." };
  if (!d.label.trim()) return { error: "Donne un libellé." };
  return {
    date: d.date, label: d.label.trim(), amount, currency: d.currency, scope: d.scope,
    categoryId: d.categoryId, notes: d.notes.trim(),
  };
}

export function usePurchaseForm({ initial, defaultDate, onSubmit, onDelete }: PurchaseFormProps) {
  const [draft, setDraft] = useState(() => initialDraft(initial, defaultDate));
  const [error, setError] = useState<string | null>(null);
  const [armedDelete, setArmedDelete] = useState(false);

  const set = <K extends keyof PurchaseDraft>(key: K, value: PurchaseDraft[K]) => {
    setArmedDelete(false);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToValues(draft);
    if ("error" in result) { setError(result.error); return; }
    onSubmit(result);
  };
  const requestDelete = () => (armedDelete ? onDelete?.() : setArmedDelete(true));

  return { draft, set, submit, error, armedDelete, requestDelete };
}
