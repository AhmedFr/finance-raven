import { Link } from "react-router";
import { Button } from "../../../../components/Button";
import type { ImportSummaryProps } from "./ImportSummary.types";
import styles from "./ImportSummary.module.css";

export function ImportSummary({ totals, onRestart }: ImportSummaryProps) {
  const fileCount = totals.files ?? 1;
  return (
    <div className={styles.summary} data-testid="import-summary">
      <h2 className={styles.title}>Import terminé</h2>
      <ul className={styles.list}>
        {fileCount > 1 && <li>{fileCount} relevés importés</li>}
        <li>{totals.inserted} transactions ajoutées</li>
        <li>{totals.duplicates} doublons ignorés</li>
        <li>{totals.transfers} virements internes</li>
      </ul>
      <div className={styles.actions}>
        <Link to="/donnees/transactions" className={styles.link}>Voir les transactions</Link>
        <Button onClick={onRestart}>Importer un autre relevé</Button>
      </div>
    </div>
  );
}
