import { Check } from "lucide-react";
import { Link } from "react-router";
import { Button } from "../../../../components/Button";
import { cx } from "../../../../lib/cx";
import { STEP_COPY } from "../checklist.constants";
import type { ChecklistRowProps } from "./ChecklistRow.types";
import styles from "./ChecklistRow.module.css";

export function ChecklistRow({ id, state, onSkip, onRestore, onLoadDemo }: ChecklistRowProps) {
  const copy = STEP_COPY[id];
  const todo = state === "todo";
  const titleId = `checklist-title-${id}`;
  return (
    <li className={styles.row} data-testid={`checklist-step-${id}`} data-state={state}>
      <span className={cx(styles.mark, state === "done" && styles.markDone)} aria-hidden="true">
        {state === "done" && <Check size={12} strokeWidth={3} />}
      </span>
      <div className={styles.body}>
        <p id={titleId} className={cx(styles.title, !todo && styles.settled)}>{copy.title}</p>
        {todo && <p className={styles.detail}>{copy.detail}</p>}
        {todo && (
          <div className={styles.actions}>
            <Link to={copy.to} className={styles.link} aria-describedby={titleId}>{copy.action}</Link>
            {onLoadDemo && <Button size="sm" variant="ghost" onClick={onLoadDemo}>Charger la démo</Button>}
          </div>
        )}
      </div>
      {todo && <Button size="sm" variant="ghost" aria-describedby={titleId} onClick={() => onSkip(id)}>Passer</Button>}
      {state === "skipped" && <Button size="sm" variant="ghost" aria-describedby={titleId} onClick={() => onRestore(id)}>Reprendre</Button>}
    </li>
  );
}
