import { useId } from "react";
import type { ActivityNature, ActivityStatus } from "../../../../domain/model.types";
import type { ActivityFormProps } from "./ActivityForm.types";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { INVOICE_MENTION_SUGGESTIONS } from "../../../../domain/activities/activities.constants";
import { ACTIVITY_NATURES, ACTIVITY_STATUSES, BASCULE_FR } from "../../../../i18n/bascule";
import { ACTIVITY_FORM_FR as T } from "./ActivityForm.constants";
import { useActivityForm } from "./useActivityForm";
import styles from "./ActivityForm.module.css";

export function ActivityForm({ initial, sources, defaultNature, onSubmit, onCancel }: ActivityFormProps) {
  const f = useActivityForm({ initial, defaultNature, onSubmit });
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label={T.name} htmlFor={id("label")}>
        <input id={id("label")} value={draft.label} onChange={(e) => f.set("label", e.target.value)} />
      </Field>
      <Field label={T.nature} htmlFor={id("nature")}>
        <select id={id("nature")} value={draft.nature} onChange={(e) => f.set("nature", e.target.value as ActivityNature)}>
          {ACTIVITY_NATURES.map((n) => <option key={n} value={n}>{BASCULE_FR.natures[n]}</option>)}
        </select>
      </Field>
      <Field label={T.status} htmlFor={id("status")}>
        <select id={id("status")} value={draft.status} onChange={(e) => f.set("status", e.target.value as ActivityStatus)}>
          {ACTIVITY_STATUSES.map((s) => <option key={s} value={s}>{BASCULE_FR.activityStatuses[s]}</option>)}
        </select>
      </Field>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>{T.sources}</legend>
        {sources.length === 0 && <p>{T.noSources}</p>}
        {sources.map((s) => (
          <label key={s.id} className={styles.check}>
            <input type="checkbox" checked={draft.sourceIds.includes(s.id)} onChange={() => f.toggleSource(s.id)} />
            {s.name}
          </label>
        ))}
      </fieldset>
      <Field label={T.mentions} htmlFor={id("mentions")} hint={T.mentionsHint}>
        <textarea id={id("mentions")} className={styles.textarea} value={draft.mentions} onChange={(e) => f.set("mentions", e.target.value)} />
      </Field>
      <div className={styles.chips} role="group" aria-label={T.suggestions}>
        {INVOICE_MENTION_SUGGESTIONS.map((s) => (
          <button key={s.id} type="button" className={styles.chip} title={s.when} onClick={() => f.addMention(s.text)}>{s.text}</button>
        ))}
      </div>
      <Field label={T.insurance} htmlFor={id("insurance")}>
        <input id={id("insurance")} value={draft.insurance} onChange={(e) => f.set("insurance", e.target.value)} />
      </Field>
      <Field label={T.notes} htmlFor={id("notes")}>
        <textarea id={id("notes")} className={styles.textarea} value={draft.notes} onChange={(e) => f.set("notes", e.target.value)} />
      </Field>
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>{T.cancel}</Button>
        <Button type="submit" variant="primary">{T.save}</Button>
      </div>
    </form>
  );
}
