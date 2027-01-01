import { Card } from "../../../../components/Card";
import { Field } from "../../../../components/Field";
import { formatEur, formatPct } from "../../../../domain/format/format";
import { BASCULE_FR } from "../../../../i18n/bascule";
import type { SimulatorResultsProps } from "./SimulatorResults.types";
import { uniqueAssumptions } from "./SimulatorResults.utils";
import styles from "./SimulatorResults.module.css";

export function SimulatorResults({ years, year, onYearChange, input, results }: SimulatorResultsProps) {
  return (
    <Card title="4. Résultats du simulateur" tone="white">
      <Field label="Année du simulateur" htmlFor="dossier-sim-year" className={styles.year}>
        <select id="dossier-sim-year" value={year} onChange={(e) => onYearChange(Number(e.target.value))} data-print-hide>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </Field>
      {input && (
        <p className={styles.params}>
          {`Année ${input.year} : CA ${formatEur(input.revenue)}, charges ${formatEur(input.annualCharges)}, rémunération ${formatPct(input.salaryShare)}, dividendes ${formatPct(input.dividendShare)}, ${input.fiscalParts} part(s) fiscale(s), autres revenus du foyer ${formatEur(input.otherHouseholdIncome)}, impôt en micro : ${input.microTax === "vfl" ? `versement libératoire (${formatPct(input.vflRate / 100)})` : "barème"}.`}
        </p>
      )}
      {!results && <p className={styles.empty}>Calcul en cours…</p>}
      <div className={styles.grid}>
        {results?.map((r) => (
          <article key={r.option} className={styles.option} data-testid={`dossier-result-${r.option}`}>
            <h3 className={styles.name}>{BASCULE_FR.options[r.option]}</h3>
            <p className={styles.net}>
              <span className={styles.caption}>Net dans ta poche</span>
              <span className={`num ${styles.big}`}>{formatEur(r.netInPocket.mid)}</span>
              <span className={`num ${styles.range}`}>{`${formatEur(r.netInPocket.low)} à ${formatEur(r.netInPocket.high)}`}</span>
            </p>
            <dl className={styles.details}>
              <div><dt>Reste dans la société</dt><dd className="num">{formatEur(r.leftInCompany.mid)}</dd></div>
              <div><dt>Cotisations</dt><dd className="num">{formatEur(r.cotisations)}</dd></div>
              <div><dt>Impôt sur le revenu</dt><dd className="num">{formatEur(r.incomeTax)}</dd></div>
              <div><dt>Impôt sur les sociétés</dt><dd className="num">{formatEur(r.corporateTax)}</dd></div>
              <div><dt>Impôt sur les dividendes</dt><dd className="num">{formatEur(r.dividendTax)}</dd></div>
              <div><dt>Frais fixes</dt><dd className="num">{formatEur(r.fixedCosts)}</dd></div>
              <div><dt>Trimestres de retraite</dt><dd className="num">{r.retirementQuarters}</dd></div>
            </dl>
            {r.warnings.map((w) => <p key={w} className={styles.warning}>{w}</p>)}
          </article>
        ))}
      </div>
      {results && (
        <section className={styles.assumptions} aria-label="Hypothèses retenues">
          <h3 className={styles.assumptionsTitle}>Hypothèses retenues</h3>
          <ul className={styles.list}>
            {uniqueAssumptions(results).map((a) => (
              <li key={a.id}>
                {a.label}
                {a.verified ? "" : " (à vérifier)"}
                {a.sourceUrl && <>{" "}<a href={a.sourceUrl} target="_blank" rel="noreferrer">source</a></>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Card>
  );
}
