import { Wallet } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../../components/Card";
import { Gauge } from "../../../../components/Gauge";
import { formatAmount } from "../../../donnees/format";
import type { BudgetHomeCardViewProps } from "./BudgetHomeCardView.types";
import styles from "./BudgetHomeCardView.module.css";

export function BudgetHomeCardView({ total, target, toClassify, hasAccounts }: BudgetHomeCardViewProps) {
  return (
    <Card icon={Wallet} title="Budget">
      {hasAccounts ? (
        <div className={styles.body}>
          <p className={styles.line}>
            <strong className="num">{formatAmount(total, "EUR")}</strong>
            <span className={styles.sub}>{target === null ? "dépensés ce mois-ci, pas d'objectif" : `dépensés sur ${formatAmount(target, "EUR")}`}</span>
          </p>
          {target !== null && target > 0 && <Gauge ratio={total / target} label="Budget du mois" />}
          <p className={styles.sub}>{toClassify} {toClassify > 1 ? "transactions" : "transaction"} à classer</p>
        </div>
      ) : (
        <p className={styles.sub}>Importe un relevé pour suivre ton budget.</p>
      )}
      <Link to="/budget" className={styles.link}>Voir le budget</Link>
    </Card>
  );
}
