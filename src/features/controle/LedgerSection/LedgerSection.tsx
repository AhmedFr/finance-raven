import { FileDown } from "lucide-react";
import { useId } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { ALL_YEARS, ALL_YEARS_LABEL } from "./LedgerSection.constants";
import type { LedgerSectionProps } from "./LedgerSection.types";
import { useLedgerExport } from "./useLedgerExport";
import styles from "./LedgerSection.module.css";

export function LedgerSection(props: LedgerSectionProps) {
  const { year, setYear, years, count, download, error } = useLedgerExport(props);
  const selectId = useId();
  return (
    <div className={styles.block} id="livre">
      <h2 className={styles.title}>Livre des recettes</h2>
      <p className={styles.line}>Un registre chronologique de tes encaissements : date, client, nature, montant, mode de règlement et référence.</p>
      <Field label="Année" htmlFor={selectId}>
        <select id={selectId} value={String(year)} onChange={(e) => setYear(e.target.value === ALL_YEARS ? "all" : Number(e.target.value))}>
          <option value={ALL_YEARS}>{ALL_YEARS_LABEL}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </Field>
      <p className={styles.count} data-testid="ledger-count">{count} {count > 1 ? "lignes" : "ligne"}</p>
      <div>
        <Button variant="primary" onClick={() => void download()}>
          <FileDown size={18} aria-hidden="true" />
          Télécharger le livre des recettes
        </Button>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
