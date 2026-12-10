import { useId, useState } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import type { CategorySectionProps } from "./CategorySection.types";
import { CATEGORY_SECTION_FR as T } from "./CategorySection.constants";
import styles from "./CategorySection.module.css";

export function CategorySection({ categories, categoryId, ruled, suggestedMatch, busy = false, onChange, onCreateRule }: CategorySectionProps) {
  const uid = useId();
  const [match, setMatch] = useState(suggestedMatch);
  const canCreate = categoryId !== null && match.trim() !== "" && !busy;
  return (
    <section className={styles.section} aria-label={T.label}>
      <h3 className={styles.title}>{T.label}</h3>
      <Field label={T.select} htmlFor={`${uid}-category`}>
        <select id={`${uid}-category`} value={categoryId ?? ""} disabled={busy} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">{T.none}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      {ruled && <p className={styles.hint}>{T.ruled}</p>}
      <Field label={T.match} htmlFor={`${uid}-match`}>
        <input id={`${uid}-match`} value={match} onChange={(e) => setMatch(e.target.value)} />
      </Field>
      <Button disabled={!canCreate} onClick={() => onCreateRule(match.trim())}>{T.createRule}</Button>
    </section>
  );
}
