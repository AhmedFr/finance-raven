import { Trash2 } from "lucide-react";
import { Button } from "../../../../components/Button";
import { PrintValue } from "../PrintValue";
import type { QuestionRowProps } from "./QuestionRow.types";
import styles from "./QuestionRow.module.css";

export function QuestionRow({ index, question, onChange, onRemove }: QuestionRowProps) {
  const n = index + 1;
  return (
    <li className={styles.row} data-testid="question-row">
      <div className={styles.fields} data-print-hide>
        <textarea aria-label={`Question ${n}`} className={styles.area} rows={2} value={question.text} onChange={(e) => onChange({ text: e.target.value })} />
        <Button variant="ghost" size="sm" aria-label={`Supprimer la question ${n}`} onClick={onRemove}>
          <Trash2 size={18} aria-hidden="true" />
        </Button>
        <textarea aria-label={`Réponse à la question ${n}`} className={`${styles.area} ${styles.answer}`} rows={2} placeholder="Réponse du comptable" value={question.answer ?? ""} onChange={(e) => onChange({ answer: e.target.value === "" ? null : e.target.value })} />
      </div>
      <div className={styles.print}>
        <PrintValue text={`${n}. ${question.text}`} />
        <PrintValue text={question.answer ?? "Réponse :"} />
      </div>
    </li>
  );
}
