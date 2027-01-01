import { TriangleAlert } from "lucide-react";
import type { StatusResultBlockProps } from "./StatusResultBlock.types";
import { Pill } from "../../../../components/Pill";
import { formatEur } from "../../../../domain/format/format";
import { cx } from "../../../../lib/cx";
import { SIM_FR as T } from "../simulator.constants";
import { formatRange } from "../simulatorFormat";
import styles from "./StatusResultBlock.module.css";

export function StatusResultBlock({ result, children }: StatusResultBlockProps) {
  const rows: Array<[string, string]> = [
    [T.left, formatEur(result.leftInCompany.mid)],
    [T.cotisations, formatEur(result.cotisations)],
    [T.incomeTax, formatEur(result.incomeTax)],
    [T.corporateTax, formatEur(result.corporateTax)],
    [T.dividendTax, formatEur(result.dividendTax)],
    [T.fixedCosts, formatEur(result.fixedCosts)],
  ];
  return (
    <li className={styles.block} data-testid={`status-result-${result.option}`}>
      <div className={styles.head}>
        <h3 className={styles.name}>{result.label}</h3>
        {!result.available && <Pill tone="warn">{T.unavailable}</Pill>}
      </div>
      {result.available && (
        <>
          <div>
            <span className={styles.netLabel}>{T.net}</span>
            <p className={cx("num", styles.mid)}>{formatEur(result.netInPocket.mid)}</p>
            <p className={cx("num", styles.range)}>{formatRange(result.netInPocket)}</p>
          </div>
          <dl className={cx("num", styles.rows)}>
            {rows.map(([term, value]) => (
              <div key={term} className={styles.pair}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <dt>{T.quarters}</dt>
            <dd>{result.retirementQuarters === 0 ? <Pill tone="warn">{T.noQuarters}</Pill> : result.retirementQuarters}</dd>
          </dl>
        </>
      )}
      {result.warnings.length > 0 && (
        <ul className={styles.warnings}>
          {result.warnings.map((w) => (
            <li key={w} className={styles.warning}><TriangleAlert size={16} aria-hidden="true" />{w}</li>
          ))}
        </ul>
      )}
      {children}
    </li>
  );
}
