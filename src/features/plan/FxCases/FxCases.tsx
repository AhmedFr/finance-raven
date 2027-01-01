import { FxNote } from "../../../components/FxNote";
import { formatEur } from "../../../domain/format/format";
import { fxCaseLabel } from "../format";
import type { FxCasesProps } from "./FxCases.types";
import styles from "./FxCases.module.css";

export function FxCases({ cases, quotes, currencies }: FxCasesProps) {
  if (currencies.length === 0 || cases.length === 0) return null;
  return (
    <section className={styles.section} aria-label="Taux de change" data-testid="plan-fx">
      <h2 className={styles.title}>Et si le change bouge ?</h2>
      <FxNote quotes={quotes} currencies={currencies} />
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Cas</th>
            <th scope="col">Encaissements</th>
            <th scope="col">Reste</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((item) => (
            <tr key={item.id} data-case={item.id}>
              <th scope="row">{fxCaseLabel(item)}</th>
              <td>{formatEur(item.totals.receipts.total)}</td>
              <td>{formatEur(item.totals.remaining)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>Les montants déjà reçus ne bougent pas.</p>
    </section>
  );
}
