import { PiggyBank } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { BUDGET_LINKS } from "./BudgetSection.constants";
import styles from "./BudgetSection.module.css";

export function BudgetSection() {
  return (
    <Card icon={PiggyBank} title="Budget">
      <p className={styles.line}>Suis tes dépenses par catégorie, classe tes transactions et garde un œil sur tes dettes.</p>
      <div className={styles.links}>
        {BUDGET_LINKS.map(({ to, label }) => <Link key={to} to={to} className={styles.link}>{label}</Link>)}
      </div>
    </Card>
  );
}
