import { Card } from "../../../../components/Card";
import { Gauge } from "../../../../components/Gauge";
import { formatAmount } from "../../../donnees/format";
import type { BudgetSummaryProps } from "./BudgetSummary.types";
import styles from "./BudgetSummary.module.css";

const eur = (x: number | null) => (x === null ? "Pas de donnée" : formatAmount(x, "EUR"));

export function BudgetSummary({ budget }: BudgetSummaryProps) {
  const target = budget.totalTarget;
  return (
    <Card title="Résumé du mois">
      <div data-testid="budget-total" className={styles.body}>
        <div className={styles.row}>
          <span className={styles.name}>Dépensé</span>
          <strong className={`${styles.big} num`}>{formatAmount(budget.total, "EUR")}</strong>
        </div>
        <div className={styles.row}>
          <span className={styles.name}>Objectif</span>
          <span className="num">{target === null ? "Pas d'objectif" : formatAmount(target, "EUR")}</span>
        </div>
        {target !== null && target > 0 && <Gauge ratio={budget.total / target} label="Dépensé par rapport à l'objectif" />}
        <div className={styles.row}>
          <span className={styles.name}>Moyenne 3 mois</span>
          <span className="num">{eur(budget.totalAvg3)}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.name}>Moyenne 12 mois</span>
          <span className="num">{eur(budget.totalAvg12)}</span>
        </div>
        {budget.unconverted > 0 && (
          <p className={styles.note}>{budget.unconverted} transactions sans taux de change ne sont pas comptées.</p>
        )}
      </div>
    </Card>
  );
}
