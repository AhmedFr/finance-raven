import { useState, type FormEvent } from "react";
import { draftFromEnvelope, draftToInput, emptyDraft } from "./envelopeDraft";
import type { EnvelopeDraft, EnvelopeFormProps } from "./EnvelopeForm.types";

export function useEnvelopeForm({ initial, onSubmit }: Pick<EnvelopeFormProps, "initial" | "onSubmit">) {
  const [draft, setDraft] = useState<EnvelopeDraft>(() => (initial ? draftFromEnvelope(initial) : emptyDraft()));
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof EnvelopeDraft>(key: K, value: EnvelopeDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToInput(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onSubmit(result.input);
  };
  return { draft, error, set, submit };
}
