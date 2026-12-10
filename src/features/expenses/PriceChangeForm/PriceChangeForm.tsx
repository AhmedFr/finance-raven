import type { PriceChangeFormProps } from "./PriceChangeForm.types";
import { Button } from "../../../components/Button";
import { formatPrice } from "../../../domain/expenses";
import { formatDay } from "../../../domain/format/format";
import { PriceFields } from "../PriceFields";
import { currentPriceOf, usePriceChangeForm } from "./usePriceChangeForm";
import styles from "./PriceChangeForm.module.css";

export function PriceChangeForm({ subscription, today, onSubmit, onCancel }: PriceChangeFormProps) {
  const current = currentPriceOf(subscription, today);
  const f = usePriceChangeForm({ current, today, endDate: subscription.endDate, onSubmit });
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <p className={styles.note}>
        {subscription.label} : tarif actuel {formatPrice(current)}{current.planLabel ? ` (${current.planLabel})` : ""}
      </p>
      <PriceFields draft={f.draft} onChange={f.patch} planLabelText="Nouvelle formule" dateLabelText="Date d'effet" wideClassName={styles.wide} />
      {f.afterEnd && subscription.endDate !== null && (
        <p data-testid="price-change-after-end" role="status" className={styles.warning}>
          Cet abonnement se termine le {formatDay(subscription.endDate)} : un changement après cette date ne s'appliquera jamais.
        </p>
      )}
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Programmer le changement</Button>
      </div>
    </form>
  );
}
