import { Link } from "react-router";
import type { UnlinkedExpensesInfoProps } from "./UnlinkedExpensesInfo.types";
import styles from "./UnlinkedExpensesInfo.module.css";

export function UnlinkedExpensesInfo({ count }: UnlinkedExpensesInfoProps) {
  if (count <= 0) return null;
  return (
    <div className={styles.info} data-testid="unlinked-expenses">
      <p>{count} {count > 1 ? "dépenses perso de ce mois sans transaction" : "dépense perso de ce mois sans transaction"}</p>
      <Link to="/depenses" className={styles.link}>Voir les dépenses</Link>
    </div>
  );
}
