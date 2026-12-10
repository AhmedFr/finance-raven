import { useState, type FormEvent } from "react";
import type { Debt, DebtInput } from "../../../../domain/debts/debts.types";
import { toNullableNumber } from "../../../../lib/numbers";
import type { DebtDraft, DebtFormProps } from "./DebtForm.types";

export function initialDraft(initial: Debt | null, defaultDate: string): DebtDraft {
  if (!initial) return { creditor: "", amount: "", startDate: defaultDate, scheduled: false, monthlyAmount: "", firstDueDate: defaultDate };
  const s = initial.schedule;
  return {
    creditor: initial.creditor, amount: String(initial.amount), startDate: initial.startDate, scheduled: s != null,
    monthlyAmount: s ? String(s.monthlyAmount) : "", firstDueDate: s ? s.firstDueDate : initial.startDate,
  };
}

export function draftToInput(d: DebtDraft): DebtInput | { error: string } {
  const creditor = d.creditor.trim();
  const amount = toNullableNumber(d.amount);
  if (!creditor) return { error: "Indique le créancier." };
  if (amount == null || amount <= 0) return { error: "Indique un montant supérieur à zéro." };
  if (!d.startDate) return { error: "Indique la date de début." };
  if (!d.scheduled) return { creditor, amount, startDate: d.startDate, schedule: null };
  const monthly = toNullableNumber(d.monthlyAmount);
  if (monthly == null || monthly <= 0) return { error: "Indique une mensualité supérieure à zéro." };
  if (!d.firstDueDate) return { error: "Indique la première échéance." };
  return { creditor, amount, startDate: d.startDate, schedule: { monthlyAmount: monthly, firstDueDate: d.firstDueDate } };
}

export function useDebtForm({ initial, defaultDate, onSubmit, onDelete }: Pick<DebtFormProps, "initial" | "defaultDate" | "onSubmit" | "onDelete">) {
  const [draft, setDraft] = useState(() => initialDraft(initial, defaultDate));
  const [error, setError] = useState<string | null>(null);
  const [armedDelete, setArmedDelete] = useState(false);
  const set = <K extends keyof DebtDraft>(key: K, value: DebtDraft[K]) => {
    setArmedDelete(false);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };
  const requestDelete = () => (armedDelete ? onDelete?.() : setArmedDelete(true));
  return { draft, set, submit, error, armedDelete, requestDelete };
}
