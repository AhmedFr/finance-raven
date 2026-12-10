import { useRef, useState, type FormEvent } from "react";
import { newId } from "../../../../lib/newId";
import type { AccountDraft, AccountFormProps } from "./AccountForm.types";
import { draftToAccount, initialDraft } from "./accountDraft";

export function useAccountForm({ initial, onSubmit }: Pick<AccountFormProps, "initial" | "onSubmit">) {
  const [draft, setDraft] = useState(() => initialDraft(initial));
  const [error, setError] = useState<string | null>(null);
  const id = useRef(initial?.id ?? newId());

  const set = <K extends keyof AccountDraft>(key: K, value: AccountDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToAccount(draft, id.current);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };
  return { draft, set, submit, error };
}
