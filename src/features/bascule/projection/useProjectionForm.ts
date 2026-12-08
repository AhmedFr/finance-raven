import { useState, type FormEvent } from "react";
import type { Currency, PaymentLag } from "../../../domain/model.types";
import type { ProjectionDraft } from "./projection.types";
import type { ProjectionFormProps } from "./ProjectionForm/ProjectionForm.types";
import { draftToValues, initialDraft } from "./projection.utils";

export function useProjectionForm({ sources, defaultDate, lags, onSubmit }: ProjectionFormProps) {
  const [draft, setDraft] = useState(() => initialDraft(sources, defaultDate, lags));
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ProjectionDraft>(key: K, value: ProjectionDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const pickSource = (id: string) => {
    const s = sources.find((x) => x.id === id);
    setDraft((d) => ({ ...d, sourceId: id, currency: s?.currency ?? d.currency, lag: lags[id] ?? 0 }));
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToValues(draft);
    if ("error" in result) { setError(result.error); return; }
    setError(null);
    onSubmit(result);
  };

  return {
    draft, error, set, pickSource, submit,
    setCurrency: (c: Currency) => set("currency", c),
    setLag: (l: PaymentLag) => set("lag", l),
  };
}
