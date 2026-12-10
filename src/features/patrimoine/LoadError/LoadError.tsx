import { Button } from "../../../components/Button";
import type { LoadErrorProps } from "./LoadError.types";
import styles from "./LoadError.module.css";

export function LoadError({ subject, onRetry }: LoadErrorProps) {
  return (
    <div role="alert" className={styles.box} data-testid="statements-error">
      <p className={styles.text}>Impossible de charger {subject}.</p>
      <Button onClick={onRetry}>Réessayer</Button>
    </div>
  );
}
