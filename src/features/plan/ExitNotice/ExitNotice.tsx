import { Link } from "react-router";
import type { ExitNoticeProps } from "./ExitNotice.types";
import styles from "./ExitNotice.module.css";

export function ExitNotice({ exitYear }: ExitNoticeProps) {
  return (
    <div className={styles.notice} data-testid="plan-exit-notice">
      <p>
        À partir du 1er janvier {exitYear} tu ne seras plus en micro : la réserve fiscale est calculée ici avec les taux micro, elle est donc indicative.
      </p>
      <Link to="/bascule/simulateur" className={styles.link}>Comparer les statuts</Link>
    </div>
  );
}
