import { useState, type FormEvent } from "react";
import type { DeclarationFormProps, DeclarationDraft } from "./DeclarationForm.types";
import { draftToInput, initialDraft } from "./declarationDraft";

export function useDeclarationForm({ row, today, onSubmit, onDelete }: Pick<DeclarationFormProps, "row" | "today" | "onSubmit" | "onDelete">) {
  const [draft, setDraft] = useState(() => initialDraft(row, today));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [armedDelete, setArmedDelete] = useState(false);
  const set = <K extends keyof DeclarationDraft>(key: K, value: DeclarationDraft[K]) => {
    setArmedDelete(false);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft, row.declaration);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    setBusy(true);
    const failure = await onSubmit({ ...result.input, periodKey: row.period.key }, result.file);
    setBusy(false);
    if (failure) setError(failure);
  };
  const requestDelete = async () => {
    const declaration = row.declaration;
    if (!declaration) return;
    if (!armedDelete) { setArmedDelete(true); return; }
    setBusy(true);
    setError(null);
    const failure = await onDelete(declaration);
    setBusy(false);
    if (failure) {
      setArmedDelete(false);
      setError(failure);
    }
  };
  return { draft, set, submit, error, busy, armedDelete, requestDelete };
}
