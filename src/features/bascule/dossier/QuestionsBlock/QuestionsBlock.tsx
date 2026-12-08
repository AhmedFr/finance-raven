import { Plus } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { Field } from "../../../../components/Field";
import { QuestionRow } from "../QuestionRow";
import type { QuestionsBlockProps } from "./QuestionsBlock.types";
import styles from "./QuestionsBlock.module.css";

export function QuestionsBlock({ questions, onAdd, onChange, onRemove }: QuestionsBlockProps) {
  const [draft, setDraft] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.trim() === "") return;
    onAdd(draft.trim());
    setDraft("");
  };
  return (
    <Card title="6. Questions à poser" tone="white">
      {questions.length === 0 && <p className={styles.empty}>Aucune question. Ajoute ce que tu veux demander à ton comptable.</p>}
      {questions.length > 0 && (
        <ol className={styles.list} aria-label="Questions">
          {questions.map((q, i) => (
            <QuestionRow key={q.id} index={i} question={q} onChange={(patch) => onChange(q.id, patch)} onRemove={() => onRemove(q.id)} />
          ))}
        </ol>
      )}
      <form className={styles.form} onSubmit={submit} data-print-hide noValidate>
        <Field label="Nouvelle question" htmlFor="dossier-new-question" className={styles.field}>
          <input id="dossier-new-question" value={draft} placeholder="Ex. Quand créer la société ?" onChange={(e) => setDraft(e.target.value)} />
        </Field>
        <Button type="submit" variant="secondary" disabled={draft.trim() === ""}>
          <Plus size={18} aria-hidden="true" />
          Ajouter une question
        </Button>
      </form>
    </Card>
  );
}
