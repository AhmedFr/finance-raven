import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import type { CreateEntryFormProps } from "./CreateEntryForm.types";
import styles from "./CreateEntryForm.module.css";

export function CreateEntryForm({ draft, sources, busy = false, onSubmit }: CreateEntryFormProps) {
  const uid = useId();
  const [sourceId, setSourceId] = useState(draft.sourceId ?? sources[0]?.id ?? "");
  const [label, setLabel] = useState(draft.label);
  const [error, setError] = useState<string | null>(null);

  if (sources.length === 0) {
    return <p className={styles.hint}>Ajoute d'abord une source (un client) dans Réglages pour créer un encaissement.</p>;
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!sourceId) { setError("Choisis une source."); return; }
    if (!label.trim()) { setError("Donne un libellé."); return; }
    setError(null);
    onSubmit(sourceId, label.trim());
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Source" htmlFor={`${uid}-source`}>
        <select id={`${uid}-source`} value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
          {draft.sourceId === null && <option value="">Choisir</option>}
          {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Libellé" htmlFor={`${uid}-label`}>
        <input id={`${uid}-label`} value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <Button type="submit" variant="primary" disabled={busy}>Créer l'encaissement</Button>
    </form>
  );
}
