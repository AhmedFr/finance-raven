import { Pill } from "../../../../components/Pill";
import { microNoteOf } from "../../../../domain/exit/microStay";
import { formatEur, formatPct } from "../../../../domain/format/format";
import { BASCULE_FR } from "../../../../i18n/bascule";
import { KindTag } from "../../KindTag";
import { barShares, formatLongDate, STATUS_TONE } from "../calendar.utils";
import type { ExitYearRowProps } from "./ExitYearRow.types";
import styles from "./ExitYearRow.module.css";

export function ExitYearRow({ year: y }: ExitYearRowProps) {
  const bar = barShares(y.caReal, y.caPlanned, y.caProjected, y.cap.globalCap);
  const statusLabel = BASCULE_FR.exitStatuses[y.status];
  const microNote = microNoteOf(y.status);
  const parts = [
    { kind: "real", amount: y.caReal },
    { kind: "planned", amount: y.caPlanned },
    { kind: "projected", amount: y.caProjected },
  ] as const;
  return (
    <li className={styles.row} data-testid={`exit-year-${y.year}`}>
      <div className={styles.head}>
        <h3 className={styles.year}>{y.year}</h3>
        <Pill tone={STATUS_TONE[y.status]}>{statusLabel}</Pill>
        {y.status === "exit_required" && y.exitDate && <span className={styles.exit}>le {formatLongDate(y.exitDate)}</span>}
      </div>
      {microNote && <p className={styles.note}>{microNote}</p>}
      <div className={styles.bar} role="img" aria-label={`${y.year} : ${formatEur(y.caTotal)} pour un plafond de ${formatEur(y.cap.globalCap)}`}>
        <span className={styles.real} style={{ width: `${bar.real}%` }} />
        <span className={styles.planned} style={{ width: `${bar.planned}%` }} />
        <span className={styles.projected} style={{ width: `${bar.projected}%` }} />
        <span className={styles.cap} style={{ left: `${bar.cap}%` }} />
      </div>
      <div className={styles.figures}>
        <span className="num">{formatEur(y.caTotal)} sur {formatEur(y.cap.globalCap)}</span>
        <span className="num">{formatPct(y.ratio)}</span>
      </div>
      <ul className={styles.legend}>
        {parts.filter((p) => p.amount > 0).map((p) => (
          <li key={p.kind}><KindTag kind={p.kind} /><span className="num">{formatEur(p.amount)}</span></li>
        ))}
      </ul>
      {y.cap.kind === "mixed" && y.cap.servicesCap != null && (
        <p className={styles.note}>
          Activité mixte : plafond de {formatEur(y.cap.globalCap)} au total, dont {formatEur(y.cap.servicesCap)} au plus pour les prestations de services.
        </p>
      )}
    </li>
  );
}
