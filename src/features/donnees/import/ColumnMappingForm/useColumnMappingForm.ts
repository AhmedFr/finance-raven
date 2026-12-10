import { useMemo, useRef, useState, type FormEvent } from "react";
import { sniffCsv } from "../../../../domain/statements/readers";
import { newId } from "../../../../lib/newId";
import type { ColumnMappingFormProps, MappingDraft } from "./ColumnMappingForm.types";
import { draftToMapping, emptyDraft, guessColumns, guessDecimal, resetMissingColumns, validateDraft } from "./mappingDraft";

export function useColumnMappingForm({ bytes, onSubmit }: Pick<ColumnMappingFormProps, "bytes" | "onSubmit">) {
  const first = useMemo(() => sniffCsv(bytes), [bytes]);
  const [draft, setDraft] = useState<MappingDraft>(() => ({
    ...emptyDraft(), delimiter: first.delimiter, encoding: first.encoding, decimal: guessDecimal(first.sample),
    ...guessColumns(first.headers, first.sample),
  }));
  const [error, setError] = useState<string | null>(null);
  const id = useRef(newId());
  const sniffed = useMemo(() => sniffCsv(bytes, draft.encoding, draft.delimiter), [bytes, draft.encoding, draft.delimiter]);

  const set = <K extends keyof MappingDraft>(key: K, value: MappingDraft[K]) =>
    setDraft((d) => {
      const next = { ...d, [key]: value };
      if (key !== "delimiter" && key !== "encoding") return next;
      const reread = sniffCsv(bytes, next.encoding, next.delimiter);
      return resetMissingColumns(next, reread.headers, reread.sample);
    });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = validateDraft(draft, sniffed.headers);
    setError(problem);
    if (!problem) onSubmit(draftToMapping(draft, id.current, new Date()));
  };
  return { draft, set, submit, error, headers: sniffed.headers, sample: sniffed.sample };
}
