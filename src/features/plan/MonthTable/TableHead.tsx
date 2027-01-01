import { cx } from "../../../lib/cx";
import type { TableHeadProps } from "./TableHead.types";
import styles from "./MonthTable.module.css";

const MONTH_COLUMNS = ["Encaissements", "Réserve à prévoir", "Vie courante", "Reste"];

export function TableHead({ envelopes, showUnallocated }: TableHeadProps) {
  const grouped = envelopes.length > 0;
  const caisseColumns = envelopes.length + (showUnallocated ? 1 : 0);
  const columns = MONTH_COLUMNS.map((label) => <th key={label} scope="col">{label}</th>);
  return (
    <>
      <colgroup />
      <colgroup span={MONTH_COLUMNS.length} />
      {grouped && <colgroup span={caisseColumns} />}
      <thead>
        {grouped ? (
          <>
            <tr>
              <th scope="col" rowSpan={2}>Mois</th>
              <th scope="colgroup" colSpan={MONTH_COLUMNS.length} className={styles.group}>Ton mois</th>
              <th scope="colgroup" colSpan={caisseColumns} className={cx(styles.group, styles.split)}>Dans tes caisses</th>
            </tr>
            <tr>
              {columns}
              {envelopes.map((envelope, i) => (
                <th key={envelope.id} scope="col" className={cx(i === 0 && styles.split)}>{envelope.label}</th>
              ))}
              {showUnallocated && <th scope="col">Non réparti</th>}
            </tr>
          </>
        ) : (
          <tr>
            <th scope="col">Mois</th>
            {columns}
          </tr>
        )}
      </thead>
    </>
  );
}
