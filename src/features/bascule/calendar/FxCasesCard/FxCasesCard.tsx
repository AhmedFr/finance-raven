import { ArrowLeftRight } from "lucide-react";
import { Card } from "../../../../components/Card";
import { yearOf } from "../../../../domain/dates/dates";
import { formatEur, formatPct } from "../../../../domain/format/format";
import { formatLongDate } from "../calendar.utils";
import type { FxCasesCardProps } from "./FxCasesCard.types";
import styles from "./FxCasesCard.module.css";

const titleOf = (factor: number) => {
  if (factor === 1) return "Au taux actuel";
  const change = formatPct(Math.round(Math.abs(factor - 1) * 100) / 100);
  return `Tes devises valent ${change} de ${factor < 1 ? "moins" : "plus"}`;
};

export function FxCasesCard({ cases, currencies, today }: FxCasesCardProps) {
  if (currencies.length === 0) return null;
  const years = [yearOf(today), yearOf(today) + 1];
  return (
    <Card icon={ArrowLeftRight} title="Et si le change bouge ?">
      <p className={styles.intro}>Seul l'argent pas encore reçu change de valeur : les montants déjà reçus ne bougent pas.</p>
      <ul className={styles.cases} data-testid="fx-cases">
        {cases.map(({ id, factor, calendar }) => (
          <li key={id} className={styles.case} data-testid={`fx-case-${id}`}>
            <h3 className={styles.title}>{titleOf(factor)}</h3>
            <dl className={styles.figures}>
              {years.map((year) => (
                <div key={year} className={styles.figure}>
                  <dt>Revenu attendu en {year}</dt>
                  <dd className="num">{formatEur(calendar.years.find((y) => y.year === year)?.caTotal ?? 0)}</dd>
                </div>
              ))}
              <div className={styles.figure}>
                <dt>Sortie de la micro</dt>
                <dd>{calendar.exitDate ? formatLongDate(calendar.exitDate) : "Pas de sortie prévue"}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </Card>
  );
}
