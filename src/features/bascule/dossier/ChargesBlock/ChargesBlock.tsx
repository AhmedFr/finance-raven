import { Plus } from "lucide-react";
import { Button } from "../../../../components/Button";
import { Card } from "../../../../components/Card";
import { Field } from "../../../../components/Field";
import { formatEur } from "../../../../domain/format/format";
import { ChargeRow } from "../ChargeRow";
import type { ChargesBlockProps } from "./ChargesBlock.types";
import { useChargeDraft } from "./useChargeDraft";
import styles from "./ChargesBlock.module.css";

export function ChargesBlock({ charges, proExpenses, defaultYear, currentYear, onAdd, onChange, onRemove }: ChargesBlockProps) {
  const draft = useChargeDraft(defaultYear, onAdd);
  const total = charges.reduce((sum, c) => sum + c.amount, 0);
  return (
    <Card title="3. Charges connues" tone="white" className={styles.card}>
      {charges.length === 0 && <p className={styles.empty}>Aucune charge saisie. Ajoute celles que ton comptable doit connaître (logiciels, assurance, matériel).</p>}
      {charges.length > 0 && (
        <ul className={styles.list} aria-label="Charges">
          {[...charges].sort((a, b) => a.year - b.year).map((c) => (
            <ChargeRow key={c.id} charge={c} position={charges.indexOf(c) + 1} onChange={(patch) => onChange(c.id, patch)} onRemove={() => onRemove(c.id)} />
          ))}
        </ul>
      )}
      {charges.length > 0 && <p className={`num ${styles.total}`}>Total saisi : {formatEur(total)}</p>}
      {proExpenses.length > 0 && (
        <>
          <ul className={styles.list} aria-label="Dépenses pro">
            {proExpenses.map((e) => (
              <li key={e.year} data-testid="pro-expense-year" data-projection={e.projected ? "true" : undefined} className={`num ${styles.pro}`}>
                {e.year} · Dépenses pro : {formatEur(e.total)} (achats {formatEur(e.purchases)}, abonnements {formatEur(e.subscriptions)}{e.projected ? " en projection" : ""})
              </li>
            ))}
          </ul>
          {proExpenses.some((e) => e.projected) && <p className={styles.empty}>Abonnements des années après {currentYear} : projection d'après les tarifs connus.</p>}
          <p className={styles.empty}>Calculé depuis l'onglet Dépenses.</p>
        </>
      )}
      <form className={styles.form} onSubmit={draft.submit} data-print-hide noValidate>
        <Field label="Année de la charge" htmlFor="charge-year"><input id="charge-year" inputMode="numeric" value={draft.year} onChange={(e) => draft.setYear(e.target.value)} /></Field>
        <Field label="Libellé de la charge" htmlFor="charge-label" className={styles.wide}><input id="charge-label" value={draft.label} placeholder="Ex. Logiciels" onChange={(e) => draft.setLabel(e.target.value)} /></Field>
        <Field label="Montant de la charge (EUR)" htmlFor="charge-amount"><input id="charge-amount" inputMode="decimal" value={draft.amount} onChange={(e) => draft.setAmount(e.target.value)} /></Field>
        <Button type="submit" variant="secondary" disabled={!draft.valid} className={styles.submit}>
          <Plus size={18} aria-hidden="true" />
          Ajouter une charge
        </Button>
      </form>
    </Card>
  );
}
