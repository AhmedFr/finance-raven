import { Card } from "../../../../components/Card";
import { KindTag } from "../../KindTag";
import { microUntilSentence } from "../../../../domain/exit/microStay";
import { formatLongDate } from "../calendar.utils";
import type { ExitSummaryProps } from "./ExitSummary.types";
import styles from "./ExitSummary.module.css";

export function ExitSummary({ exitDate, basis, horizonYear, today }: ExitSummaryProps) {
  return (
    <Card tone={exitDate ? "lime" : "default"}>
      <div data-testid="exit-summary" className={styles.summary}>
        <p className={styles.headline}>
          {exitDate ? `Sortie obligatoire le ${formatLongDate(exitDate)}` : `Pas de sortie prévue d'ici ${horizonYear}`}
        </p>
        {exitDate && <p className={styles.stay}>{microUntilSentence(exitDate, today)}</p>}
        {exitDate && basis && (
          <p className={styles.basis}>
            <KindTag kind={basis} />
            <span>{basis === "real" ? "Calculée sur tes encaissements reçus." : "Calculée avec la projection de tes encaissements."}</span>
          </p>
        )}
        {!exitDate && <p className={styles.basis}>Sur la base de tes encaissements, prévus et projetés.</p>}
      </div>
    </Card>
  );
}
