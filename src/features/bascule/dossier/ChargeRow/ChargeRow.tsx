import { Trash2 } from "lucide-react";
import { Button } from "../../../../components/Button";
import { formatEur } from "../../../../domain/format/format";
import { PrintValue } from "../PrintValue";
import type { ChargeRowProps } from "./ChargeRow.types";
import { useChargeFields } from "./useChargeFields";
import styles from "./ChargeRow.module.css";

export function ChargeRow({ charge, position, onChange, onRemove }: ChargeRowProps) {
  const f = useChargeFields({ charge, onChange });
  return (
    <li className={styles.row} data-testid="charge-row">
      <div className={styles.fields} data-print-hide>
        <input aria-label={`Année de la charge ${position}`} className={styles.year} inputMode="numeric" value={f.year} onChange={(e) => f.setYear(e.target.value)} onBlur={f.commitYear} />
        <input aria-label={`Libellé de la charge ${position}`} className={styles.label} value={f.label} onChange={(e) => f.setLabel(e.target.value)} onBlur={f.commitLabel} />
        <input aria-label={`Montant de la charge ${position}`} className={styles.amount} inputMode="decimal" value={f.amount} onChange={(e) => f.setAmount(e.target.value)} onBlur={f.commitAmount} />
        <Button variant="ghost" size="sm" aria-label={`Supprimer la charge ${position}`} onClick={onRemove}>
          <Trash2 size={18} aria-hidden="true" />
        </Button>
      </div>
      <PrintValue text={`${charge.year} · ${charge.label} · ${formatEur(charge.amount)}`} />
    </li>
  );
}
