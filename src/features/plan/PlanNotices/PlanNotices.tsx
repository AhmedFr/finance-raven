import { Link } from "react-router";
import type { PlanNoticesProps } from "./PlanNotices.types";
import styles from "./PlanNotices.module.css";

export function PlanNotices({ year, caissesSetUp, hasSplit, rulePercent, suggestedPercent }: PlanNoticesProps) {
  if (!caissesSetUp) {
    return (
      <div className={styles.notice}>
        <p>Tu n'as pas encore de caisses : crée-les pour voir où va ton argent chaque mois.</p>
        <Link to="/caisses" className={styles.link}>Créer mes caisses</Link>
      </div>
    );
  }
  if (!hasSplit) {
    return (
      <div className={styles.notice}>
        <p>Ta règle de répartition est vide : l'argent à venir n'est placé dans aucune caisse.</p>
        <Link to="/caisses/regle" className={styles.link}>Remplir ma règle</Link>
      </div>
    );
  }
  if (suggestedPercent === null || (rulePercent ?? 0) >= suggestedPercent) return null;
  return (
    <div className={styles.warning} data-testid="plan-reserve-warning">
      <p>
        Pour {year}, il faudrait garder {suggestedPercent} % :{" "}
        {rulePercent === null ? "ta règle ne garde aucun pourcentage pour les impôts." : `ta règle garde ${rulePercent} %.`}
      </p>
      <Link to={`/caisses/regle?annee=${year}`} className={styles.link}>Ajuster ma règle</Link>
    </div>
  );
}
