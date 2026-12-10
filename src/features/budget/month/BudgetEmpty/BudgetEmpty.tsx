import { Link } from "react-router";
import { Card } from "../../../../components/Card";
import styles from "./BudgetEmpty.module.css";

export function BudgetEmpty() {
  return (
    <Card>
      <div className={styles.body} data-testid="budget-empty">
        <p>Importe un relevé pour suivre ton budget.</p>
        <Link to="/donnees/import" className={styles.link}>Importer un relevé</Link>
      </div>
    </Card>
  );
}
