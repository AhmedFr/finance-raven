import { Link } from "react-router";
import type { PlanEmptyProps } from "./PlanEmpty.types";
import styles from "./PlanEmpty.module.css";

export function PlanEmpty({ year }: PlanEmptyProps) {
  return (
    <section className={styles.empty} data-testid="plan-empty">
      <h2 className={styles.title}>Aucun encaissement en {year}</h2>
      <p className={styles.text}>
        Note un paiement reçu ou prévu, ou ajoute une projection de revenus : ton plan se construit à partir de là.
      </p>
      <div className={styles.actions}>
        <Link to="/encaissements" className={styles.primary}>Ajouter un encaissement</Link>
        <Link to="/bascule/calendrier" className={styles.secondary}>Projeter mes revenus</Link>
      </div>
    </section>
  );
}
