import { CalendarRange } from "lucide-react";
import { Card } from "../../../../components/Card";
import { KindTag } from "../../KindTag";
import { ExitYearRow } from "../ExitYearRow";
import { EXIT_RULE_TEXT } from "./ExitFrise.constants";
import type { ExitFriseProps } from "./ExitFrise.types";
import styles from "./ExitFrise.module.css";

export function ExitFrise({ years }: ExitFriseProps) {
  return (
    <Card icon={CalendarRange} title="Calendrier de sortie">
      <p className={styles.rule}>{EXIT_RULE_TEXT}</p>
      <div className={styles.legend} aria-label="Légende">
        <KindTag kind="real" /><KindTag kind="planned" /><KindTag kind="projected" />
      </div>
      <ol className={styles.list}>
        {years.map((y) => <ExitYearRow key={y.year} year={y} />)}
      </ol>
    </Card>
  );
}
