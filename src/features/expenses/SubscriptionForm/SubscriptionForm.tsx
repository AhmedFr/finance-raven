import { useId } from "react";
import type { ExpenseScope } from "../../../domain/expenses/expenses.types";
import type { SubscriptionFormProps } from "./SubscriptionForm.types";
import { BrandLogo } from "../../../components/BrandLogo";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { EXPENSES_FR, SCOPES } from "../../../i18n/expenses";
import { PriceFields } from "../PriceFields";
import { PriceHistory } from "../PriceHistory";
import { useCategoryOptions } from "../useCategoryOptions";
import { useSubscriptionForm } from "./useSubscriptionForm";
import styles from "./SubscriptionForm.module.css";

export function SubscriptionForm(props: SubscriptionFormProps) {
  const { initial, today, onCancel, onRemovePrice } = props;
  const f = useSubscriptionForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  const categories = useCategoryOptions(draft.categoryId);
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label="Nom de l'abonnement" htmlFor={id("label")} className={styles.wide}>
        <div className={styles.labelInputRow}>
          <BrandLogo label={draft.label || "Abonnement"} size="md" />
          <input id={id("label")} value={draft.label} placeholder="Ex. Railway, YouTube Premium…" onChange={(e) => f.set("label", e.target.value)} />
        </div>
      </Field>
      <Field label="Usage" htmlFor={id("scope")}>
        <select id={id("scope")} value={draft.scope} onChange={(e) => f.set("scope", e.target.value as ExpenseScope)}>
          {SCOPES.map((s) => <option key={s} value={s}>{EXPENSES_FR.scopes[s]}</option>)}
        </select>
      </Field>
      <Field label="Catégorie" htmlFor={id("category")}>
        <select id={id("category")} value={draft.categoryId} onChange={(e) => f.set("categoryId", e.target.value)}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      {initial ? (
        <PriceHistory prices={initial.prices} today={today} onRemove={onRemovePrice} />
      ) : (
        <PriceFields draft={draft} onChange={f.patch} planLabelText="Formule" dateLabelText="Date de début" wideClassName={styles.wide} />
      )}
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">{initial ? "Enregistrer" : "Ajouter"}</Button>
      </div>
    </form>
  );
}
