import { Pencil, RefreshCw, Trash2, XCircle } from "lucide-react";
import type { SubscriptionRowProps } from "./SubscriptionRow.types";
import { Button } from "../../../components/Button";
import { Pill } from "../../../components/Pill";
import { categoryLabel } from "../../../domain/expenses";
import { formatDay } from "../../../domain/format/format";
import { EXPENSES_FR } from "../../../i18n/expenses";
import { summarizeSubscription } from "./subscriptionSummary";
import styles from "./SubscriptionRow.module.css";

export function SubscriptionRow(props: SubscriptionRowProps) {
  const { subscription: sub, today, confirmingDelete, onEdit, onChangePrice, onCancelSubscription, onDelete, onCancelDelete } = props;
  const { label } = sub;
  const summary = summarizeSubscription(sub, today);
  return (
    <li
      className={styles.row}
      data-testid="subscription-row"
      onKeyDown={(e) => { if (e.key === "Escape" && confirmingDelete) onCancelDelete(); }}
      onBlur={(e) => { if (confirmingDelete && !e.currentTarget.contains(e.relatedTarget)) onCancelDelete(); }}
    >
      <div className={styles.head}>
        <h3 className={styles.label}>{label}</h3>
        <p className={styles.price}>{summary.priceText}</p>
        <div className={styles.badges}>
          <Pill tone={sub.scope === "pro" ? "good" : "neutral"}>{EXPENSES_FR.scopes[sub.scope]}</Pill>
          {summary.ended && sub.endDate && <Pill tone="warn">Terminé le {formatDay(sub.endDate)}</Pill>}
        </div>
        <p className={styles.meta}>{[categoryLabel(sub.categoryId), summary.planLabel].filter(Boolean).join(" · ")}</p>
      </div>
      {summary.nextText && <p className={styles.next}>{summary.nextText}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" size="sm" aria-label={`Modifier ${label}`} onClick={onEdit}><Pencil size={16} aria-hidden="true" />Modifier</Button>
        {!summary.ended && (
          <Button variant="ghost" size="sm" aria-label={`Changer de formule pour ${label}`} onClick={onChangePrice}><RefreshCw size={16} aria-hidden="true" />Changer de formule</Button>
        )}
        {!summary.ended && (
          <Button variant="ghost" size="sm" aria-label={`Résilier ${label}`} onClick={onCancelSubscription}><XCircle size={16} aria-hidden="true" />Résilier</Button>
        )}
        {confirmingDelete ? (
          <Button variant="danger" size="sm" aria-label={`Confirmer la suppression de ${label}`} onClick={onDelete}>Confirmer</Button>
        ) : (
          <Button variant="ghost" size="sm" aria-label={`Supprimer ${label}`} onClick={onDelete}><Trash2 size={16} aria-hidden="true" />Supprimer</Button>
        )}
      </div>
    </li>
  );
}
