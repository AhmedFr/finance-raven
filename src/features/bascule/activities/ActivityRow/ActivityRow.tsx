import { Pencil, Trash2 } from "lucide-react";
import type { ActivityRowProps } from "./ActivityRow.types";
import { Button } from "../../../../components/Button";
import { Pill } from "../../../../components/Pill";
import { BASCULE_FR } from "../../../../i18n/bascule";
import { ACTIVITY_ROW_FR as T, STATUS_TONE } from "./ActivityRow.constants";
import styles from "./ActivityRow.module.css";

export function ActivityRow({ activity, sourceNames, capText, hint, confirmingDelete, onEdit, onDelete, onCancelDelete }: ActivityRowProps) {
  const { label } = activity;
  return (
    <li
      className={styles.row}
      data-testid="activity-row"
      onKeyDown={(e) => { if (e.key === "Escape" && confirmingDelete) onCancelDelete(); }}
      onBlur={(e) => { if (confirmingDelete && !e.currentTarget.contains(e.relatedTarget)) onCancelDelete(); }}
    >
      <div className={styles.head}>
        <div className={styles.title}>
          <h3 className={styles.label}>{label}</h3>
          <div className={styles.badges}>
            <Pill>{BASCULE_FR.natures[activity.nature]}</Pill>
            <Pill tone={STATUS_TONE[activity.status]}>{BASCULE_FR.activityStatuses[activity.status]}</Pill>
          </div>
        </div>
        <div className={styles.actions}>
          <Button variant="ghost" aria-label={`Modifier ${label}`} onClick={onEdit}><Pencil size={18} aria-hidden="true" /></Button>
          {confirmingDelete ? (
            <Button variant="danger" aria-label={`Confirmer la suppression de ${label}`} onClick={onDelete}>{T.confirm}</Button>
          ) : (
            <Button variant="ghost" aria-label={`Supprimer ${label}`} onClick={onDelete}><Trash2 size={18} aria-hidden="true" /></Button>
          )}
        </div>
      </div>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt className={styles.term}>{T.sources}</dt>
          <dd className={styles.value}>{sourceNames.length ? sourceNames.join(", ") : T.noSources}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>{T.cap}</dt>
          <dd className={styles.value}>{capText}</dd>
        </div>
        {activity.insurance && (
          <div className={styles.fact}>
            <dt className={styles.term}>{T.insurance}</dt>
            <dd className={styles.value}>{activity.insurance}</dd>
          </div>
        )}
        {activity.notes && (
          <div className={styles.fact}>
            <dt className={styles.term}>{T.notes}</dt>
            <dd className={styles.value}>{activity.notes}</dd>
          </div>
        )}
        {activity.invoiceMentions.length > 0 && (
          <div className={styles.fact}>
            <dt className={styles.term}>{T.mentions}</dt>
            <dd className={styles.value}>
              <ul className={styles.mentions}>{activity.invoiceMentions.map((m) => <li key={m}>{m}</li>)}</ul>
            </dd>
          </div>
        )}
      </dl>
      {hint && <p className={styles.hint}><strong>{T.procedure} :</strong> {hint}</p>}
    </li>
  );
}
