import { Card } from "../../../../components/Card";
import { caTotalOfYear, caYears } from "../../../../domain/dossier/caBreakdown";
import { formatEur, formatMoney } from "../../../../domain/format/format";
import { KindTag } from "../../KindTag";
import type { CaTablesProps } from "./CaTables.types";
import styles from "./CaTables.module.css";

export function CaTables({ rows }: CaTablesProps) {
  const years = caYears(rows);
  return (
    <Card title="2. CA par année, réel, prévu et projeté" tone="white">
      {years.length === 0 && <p className={styles.empty}>Aucun encaissement ni projection pour le moment.</p>}
      {years.map((year) => (
        <section key={year} className={styles.year} aria-label={`CA ${year}`}>
          <header className={styles.head}>
            <h3 className={styles.yearTitle}>{year}</h3>
            <span className={`num ${styles.total}`}>{formatEur(caTotalOfYear(rows, year))}</span>
          </header>
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th scope="col">Client</th><th scope="col">Type</th><th scope="col" className={styles.right}>En devise</th><th scope="col" className={styles.right}>En EUR</th></tr>
              </thead>
              <tbody>
                {rows.filter((r) => r.year === year).map((r) => (
                  <tr key={`${r.sourceId}-${r.currency}-${r.kind}`}>
                    <th scope="row" className={styles.client}>{r.sourceName}</th>
                    <td><KindTag kind={r.kind} /></td>
                    <td className={`num ${styles.right}`}>{formatMoney(r.amount, r.currency)}</td>
                    <td className={`num ${styles.right}`}>{formatEur(r.eur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </Card>
  );
}
