import type { AssumptionsListProps } from "./AssumptionsList.types";
import { Pill } from "../../../../components/Pill";
import { SIM_FR as T } from "../simulator.constants";
import styles from "./AssumptionsList.module.css";

export function AssumptionsList({ assumptions }: AssumptionsListProps) {
  if (assumptions.length === 0) return <p className={styles.empty}>{T.assumptionsEmpty}</p>;
  return (
    <ul className={styles.list}>
      {assumptions.map((a) => (
        <li key={a.id} className={styles.item}>
          <span className={styles.label}>{a.label}</span>
          <span className={styles.meta}>
            <Pill tone={a.verified ? "good" : "warn"}>{a.verified ? T.verified : T.toConfirm}</Pill>
            {a.sourceUrl && (
              <a className={styles.link} href={a.sourceUrl} target="_blank" rel="noreferrer" aria-label={`${T.source} : ${a.label}`}>{T.source}</a>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
