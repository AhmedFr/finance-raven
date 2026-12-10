import { useMemo, useRef, useState, type FormEvent } from "react";
import { sniffCsv } from "../../../../domain/statements/readers";
import { newId } from "../../../../lib/newId";
import type { ColumnMappingFormProps, MappingDraft } from "./ColumnMappingForm.types";
import { draftToMapping, emptyDraft, guessColumn, guessDateFormat, guessDecimal, validateDraft } from "./mappingDraft";

export function useColumnMappingForm({ bytes, onSubmit }: Pick<ColumnMappingFormProps, "bytes" | "onSubmit">) {
  const first = useMemo(() => sniffCsv(bytes), [bytes]);
  const [draft, setDraft] = useState<MappingDraft>(() => ({
    ...emptyDraft(), delimiter: first.delimiter, encoding: first.encoding, decimal: guessDecimal(first.sample),
    dateFormat: guessDateFormat(first.headers, first.sample, guessColumn(first.headers, "date")),
    date: guessColumn(first.headers, "date"), amount: guessColumn(first.headers, "amount"), debit: guessColumn(first.headers, "debit"),
    credit: guessColumn(first.headers, "credit"), label: guessColumn(first.headers, "label"),
    counterparty: guessColumn(first.headers, "counterparty"), balance: guessColumn(first.headers, "balance"),
  }));
  const [error, setError] = useState<string | null>(null);
  const id = useRef(newId());
  const sniffed = useMemo(() => sniffCsv(bytes, draft.encoding, draft.delimiter), [bytes, draft.encoding, draft.delimiter]);

  const set = <K extends keyof MappingDraft>(key: K, value: MappingDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = validateDraft(draft);
    setError(problem);
    if (!problem) onSubmit(draftToMapping(draft, id.current, new Date()));
  };
  return { draft, set, submit, error, headers: sniffed.headers, sample: sniffed.sample };
}
