import { useId } from "react";
import { X } from "lucide-react";
import { Button } from "../../../../components/Button";
import { TOUR_CLOSE_LABEL } from "../tour.constants";
import type { TourDialogProps } from "./TourDialog.types";
import styles from "./TourDialog.module.css";

export function TourDialog({ title, body, index, total, onPrev, onNext, onClose, style, ref }: TourDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const last = index === total - 1;
  return (
    <div ref={ref} className={styles.dialog} style={style} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={bodyId} tabIndex={-1} data-testid="tour-dialog">
      <div className={styles.top}>
        <p className={styles.counter} aria-live="polite">Étape {index + 1} sur {total}</p>
        <button type="button" className={styles.close} onClick={onClose} aria-label={TOUR_CLOSE_LABEL}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <h2 id={titleId} className={styles.title}>{title}</h2>
      <p id={bodyId} className={styles.body}>{body}</p>
      <div className={styles.footer}>
        {index > 0 && <Button variant="ghost" onClick={onPrev}>Précédent</Button>}
        <Button variant="primary" onClick={onNext}>{last ? "Terminer" : "Suivant"}</Button>
      </div>
    </div>
  );
}
