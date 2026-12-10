import { useId } from "react";
import { Field } from "../../../../components/Field";
import { SCOPE_LABELS } from "../../accounts/AccountForm/AccountForm.constants";
import type { TransactionFilters as Filters } from "../filters";
import type { TransactionFiltersProps } from "./TransactionFilters.types";
import styles from "./TransactionFilters.module.css";

export function TransactionFilters({ accounts, value, onChange }: TransactionFiltersProps) {
  const uid = useId();
  return (
    <form className={styles.filters} aria-label="Filtres" onSubmit={(e) => e.preventDefault()}>
      <Field label="Compte" htmlFor={`${uid}-account`}>
        <select id={`${uid}-account`} value={value.accountId} onChange={(e) => onChange({ accountId: e.target.value })}>
          <option value="">Tous les comptes</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Field>
      <Field label="Mois" htmlFor={`${uid}-month`}>
        <input id={`${uid}-month`} type="month" value={value.month} onChange={(e) => onChange({ month: e.target.value })} />
      </Field>
      <Field label="Usage" htmlFor={`${uid}-scope`}>
        <select id={`${uid}-scope`} value={value.scope} onChange={(e) => onChange({ scope: e.target.value as Filters["scope"] })}>
          <option value="all">Tout</option>
          <option value="pro">{SCOPE_LABELS.pro}</option>
          <option value="perso">{SCOPE_LABELS.perso}</option>
        </select>
      </Field>
      <div className={styles.checks}>
        <label className={styles.check}>
          <input type="checkbox" checked={value.toReconcile} onChange={(e) => onChange({ toReconcile: e.target.checked })} />
          À rapprocher
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={value.transfers} onChange={(e) => onChange({ transfers: e.target.checked })} />
          Virements internes
        </label>
      </div>
    </form>
  );
}
