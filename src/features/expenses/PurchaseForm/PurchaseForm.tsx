import { useId } from "react";
import type { Currency } from "../../../domain/model.types";
import type { ExpenseScope } from "../../../domain/expenses/expenses.types";
import type { PurchaseFormProps } from "./PurchaseForm.types";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { CURRENCIES, FR } from "../../../i18n/fr";
import { EXPENSES_FR, SCOPES } from "../../../i18n/expenses";
import { useCategoryOptions } from "../useCategoryOptions";
import { usePurchaseForm } from "./usePurchaseForm";
import styles from "./PurchaseForm.module.css";

export function PurchaseForm(props: PurchaseFormProps) {
  const f = usePurchaseForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  const categories = useCategoryOptions(draft.categoryId);
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label="Date d'achat" htmlFor={id("date")}>
        <input id={id("date")} type="date" value={draft.date} onChange={(e) => f.set("date", e.target.value)} />
      </Field>
      <Field label="Usage" htmlFor={id("scope")}>
        <select id={id("scope")} value={draft.scope} onChange={(e) => f.set("scope", e.target.value as ExpenseScope)}>
          {SCOPES.map((s) => <option key={s} value={s}>{EXPENSES_FR.scopes[s]}</option>)}
        </select>
      </Field>
      <Field label="Libellé" htmlFor={id("label")} className={styles.wide}>
        <input id={id("label")} value={draft.label} placeholder="Ex. Casque audio" onChange={(e) => f.set("label", e.target.value)} />
      </Field>
      <Field label="Montant" htmlFor={id("amount")}>
        <input id={id("amount")} inputMode="decimal" value={draft.amount} onChange={(e) => f.set("amount", e.target.value)} />
      </Field>
      <Field label="Devise" htmlFor={id("currency")}>
        <select id={id("currency")} value={draft.currency} onChange={(e) => f.set("currency", e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{FR.currencies[c]}</option>)}
        </select>
      </Field>
      <Field label="Catégorie" htmlFor={id("category")} className={styles.wide}>
        <select id={id("category")} value={draft.categoryId} onChange={(e) => f.set("categoryId", e.target.value)}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      <Field label="Notes" htmlFor={id("notes")} className={styles.wide}>
        <textarea id={id("notes")} rows={3} value={draft.notes} onChange={(e) => f.set("notes", e.target.value)} />
      </Field>
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        {props.onDelete && (
          <Button variant="danger" onClick={f.requestDelete}>{f.armedDelete ? "Confirmer la suppression" : "Supprimer"}</Button>
        )}
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">{props.initial ? "Enregistrer" : "Ajouter"}</Button>
      </div>
    </form>
  );
}
