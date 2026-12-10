import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import type { RuleRowProps } from "./RuleRow.types";
import { SIGN_LABELS } from "./RuleRow.constants";
import styles from "./RuleRow.module.css";

export function RuleRow({ rule, categoryLabel, accountLabel, isFirst, isLast, onMove, onEdit, onDelete }: RuleRowProps) {
  const details = [accountLabel, rule.sign ? SIGN_LABELS[rule.sign] : null].filter(Boolean).join(" · ");
  return (
    <li className={styles.row} data-testid="rule-row">
      <div className={styles.text}>
        <strong className={styles.title}>{`« ${rule.match} » vers ${categoryLabel}`}</strong>
        {details && <span className={styles.sub}>{details}</span>}
      </div>
      <div className={styles.buttons}>
        <button type="button" className={styles.btn} aria-label="Monter" disabled={isFirst} onClick={() => onMove("up")}><ArrowUp size={18} aria-hidden="true" /></button>
        <button type="button" className={styles.btn} aria-label="Descendre" disabled={isLast} onClick={() => onMove("down")}><ArrowDown size={18} aria-hidden="true" /></button>
        <button type="button" className={styles.btn} aria-label={`Modifier la règle ${rule.match}`} onClick={onEdit}><Pencil size={18} aria-hidden="true" /></button>
        <button type="button" className={styles.btn} aria-label={`Supprimer la règle ${rule.match}`} onClick={onDelete}><Trash2 size={18} aria-hidden="true" /></button>
      </div>
    </li>
  );
}
