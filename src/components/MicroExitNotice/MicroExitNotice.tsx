import { Link } from "react-router";
import type { MicroExitNoticeProps } from "./MicroExitNotice.types";
import styles from "./MicroExitNotice.module.css";

export function MicroExitNotice({ exitYear, currentYear }: MicroExitNoticeProps) {
  const start = exitYear <= currentYear
    ? `Depuis le 1er janvier ${exitYear} tu n'es plus en micro`
    : `À partir du 1er janvier ${exitYear} tu ne seras plus en micro`;
  return (
    <div className={styles.notice} data-testid="micro-exit-notice">
      <p>
        {start} : la réserve fiscale est calculée ici avec les taux micro, elle est donc indicative.
      </p>
      <Link to="/bascule/simulateur" className={styles.link}>Comparer les statuts</Link>
    </div>
  );
}
