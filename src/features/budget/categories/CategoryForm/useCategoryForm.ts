import { useState, type FormEvent } from "react";
import type { Category, CategoryInput } from "../../../../domain/budget/budget.types";
import { toNullableNumber } from "../../../../lib/numbers";
import type { CategoryDraft, CategoryFormProps } from "./CategoryForm.types";

export function initialDraft(initial: Category | null): CategoryDraft {
  if (!initial) return { label: "", scope: "perso", target: "" };
  return { label: initial.label, scope: initial.scope, target: initial.monthlyTarget == null ? "" : String(initial.monthlyTarget) };
}

export function draftToInput(d: CategoryDraft): CategoryInput | { error: string } {
  const label = d.label.trim();
  if (!label) return { error: "Donne un nom à la catégorie." };
  const target = toNullableNumber(d.target);
  if (d.target.trim() !== "" && (target == null || target < 0)) return { error: "Indique un objectif valide." };
  return { label, scope: d.scope, monthlyTarget: target };
}

export function useCategoryForm({ initial, onSubmit }: Pick<CategoryFormProps, "initial" | "onSubmit">) {
  const [draft, setDraft] = useState(() => initialDraft(initial));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof CategoryDraft>(key: K, value: CategoryDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };
  return { draft, set, submit, error };
}
