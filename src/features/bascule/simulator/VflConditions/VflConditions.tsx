import { Pill } from "../../../../components/Pill";
import { VFL_SOURCE_URL } from "../../../../domain/statuses/vflRules.constants";
import { SIM_FR as T } from "../simulator.constants";
import type { VflConditionsProps } from "./VflConditions.types";
import { deadlineSentence, thresholdSentence } from "./VflConditions.utils";
import styles from "./VflConditions.module.css";

export function VflConditions(props: VflConditionsProps) {
  const { active, conditions } = props;
  return (
    <section className={styles.box} aria-label={T.vflTitle} data-testid="vfl-conditions">
      <h3 className={styles.title}>{T.vflTitle}</h3>
      {active && <p>{T.vflActive}</p>}
      <p>{thresholdSentence(props)}</p>
      <p>{deadlineSentence(props)} {!active && conditions.passed && <Pill tone="warn">{T.vflPassed}</Pill>}</p>
      <p className={styles.note}>{T.vflNotChecked}</p>
      <a className={styles.link} href={VFL_SOURCE_URL} target="_blank" rel="noreferrer">{T.vflSource}</a>
    </section>
  );
}
