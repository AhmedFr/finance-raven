import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { ECHEANCES_HORIZON_DAYS } from "../../../domain/dashboard";
import { DeadlineItem } from "../DeadlineItem";
import { useDeadlines } from "../useDeadlines";
import { groupDeadlines } from "./groupDeadlines";
import styles from "./EcheancesScreen.module.css";

export function EcheancesScreen() {
  const { deadlines } = useDeadlines(ECHEANCES_HORIZON_DAYS);
  const groups = groupDeadlines(deadlines);
  return (
    <>
      <ScreenHeader eyebrow="Vue d'ensemble" title="Échéances" intro={<PageIntro id="echeances" />} />
      {groups.length === 0 ? (
        <p className={styles.empty}>Aucune échéance prévue.</p>
      ) : (
        groups.map((g) => (
          <section key={g.key} className={styles.group} aria-labelledby={`echeances-${g.key}`}>
            <h2 id={`echeances-${g.key}`} className={styles.heading}>{g.label}</h2>
            <ul className={styles.list}>
              {g.deadlines.map((d) => <DeadlineItem key={d.id} deadline={d} />)}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
