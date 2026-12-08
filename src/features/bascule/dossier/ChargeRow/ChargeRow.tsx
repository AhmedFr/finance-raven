import { Trash2 } from "lucide-react";
import { Button } from "../../../../components/Button";
import { formatEur } from "../../../../domain/format/format";
import { toNumber } from "../../../../lib/numbers";
import { PrintValue } from "../PrintValue";
import type { ChargeRowProps } from "./ChargeRow.types";
import styles from "./ChargeRow.module.css";

export function ChargeRow({ charge, onChange, onRemove }: ChargeRowProps) {
  return (
    <li className={styles.row} data-testid="charge-row">
      <div className={styles.fields} data-print-hide>
        <input aria-label={`Année de ${charge.label}`} className={styles.year} inputMode="numeric" defaultValue={charge.year} onChange={(e) => onChange({ year: Math.round(toNumber(e.target.value, charge.year)) })} />
        <input aria-label={`Libellé de ${charge.label}`} className={styles.label} defaultValue={charge.label} onChange={(e) => onChange({ label: e.target.value })} />
        <input aria-label={`Montant de ${charge.label}`} className={styles.amount} inputMode="decimal" defaultValue={charge.amount} onChange={(e) => onChange({ amount: toNumber(e.target.value, 0) })} />
        <Button variant="ghost" size="sm" aria-label={`Supprimer la charge ${charge.label}`} onClick={onRemove}>
          <Trash2 size={18} aria-hidden="true" />
        </Button>
      </div>
      <PrintValue text={`${charge.year} · ${charge.label} · ${formatEur(charge.amount)}`} />
    </li>
  );
}
