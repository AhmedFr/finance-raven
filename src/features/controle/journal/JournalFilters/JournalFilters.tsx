import { useId } from "react";
import { Field } from "../../../../components/Field";
import { JOURNAL_KIND_LABELS } from "../../../../domain/journal";
import type { JournalKind } from "../../../../domain/journal/journal.types";
import { ALL_KINDS_LABEL } from "../journal.constants";
import type { KindFilter } from "../journal.types";
import type { JournalFiltersProps } from "./JournalFilters.types";
import styles from "./JournalFilters.module.css";

export function JournalFilters({ value, onChange }: JournalFiltersProps) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const kinds = Object.keys(JOURNAL_KIND_LABELS) as JournalKind[];
  return (
    <div className={styles.filters}>
      <Field label="Type" htmlFor={id("kind")}>
        <select id={id("kind")} value={value.kind} onChange={(e) => onChange({ ...value, kind: e.target.value as KindFilter })}>
          <option value="all">{ALL_KINDS_LABEL}</option>
          {kinds.map((k) => <option key={k} value={k}>{JOURNAL_KIND_LABELS[k]}</option>)}
        </select>
      </Field>
      <div className={styles.dates}>
        <Field label="Du" htmlFor={id("from")}>
          <input id={id("from")} type="date" value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} />
        </Field>
        <Field label="Au" htmlFor={id("to")}>
          <input id={id("to")} type="date" value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} />
        </Field>
      </div>
      <Field label="Rechercher" htmlFor={id("query")}>
        <input id={id("query")} type="search" value={value.query} onChange={(e) => onChange({ ...value, query: e.target.value })} />
      </Field>
    </div>
  );
}
