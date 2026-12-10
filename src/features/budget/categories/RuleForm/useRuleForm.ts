import { useState, type FormEvent } from "react";
import type { CategoryRule, CategoryRuleInput } from "../../../../domain/budget/budget.types";
import type { RuleDraftFields, RuleFormProps } from "./RuleForm.types";

export function initialDraft(initial: CategoryRule | null, defaultCategoryId: string): RuleDraftFields {
  if (!initial) return { match: "", categoryId: defaultCategoryId, accountId: "", sign: "" };
  return { match: initial.match, categoryId: initial.categoryId, accountId: initial.accountId ?? "", sign: initial.sign ?? "" };
}

export function draftToInput(d: RuleDraftFields): CategoryRuleInput | { error: string } {
  const match = d.match.trim();
  if (!match) return { error: "Indique le texte à chercher dans le libellé." };
  if (!d.categoryId) return { error: "Choisis une catégorie." };
  return { match, categoryId: d.categoryId, accountId: d.accountId || null, sign: d.sign || null };
}

export function useRuleForm({ initial, categories, onSubmit }: Pick<RuleFormProps, "initial" | "categories" | "onSubmit">) {
  const [draft, setDraft] = useState(() => initialDraft(initial, categories[0]?.id ?? ""));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof RuleDraftFields>(key: K, value: RuleDraftFields[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };
  return { draft, set, submit, error };
}
