import { useState } from "react";
import { Trash2 } from "lucide-react";
import { formatDay, formatEur, formatMoney } from "../../../../domain/format/format";
import { BASCULE_FR } from "../../../../i18n/bascule";
import { KindTag } from "../../KindTag";
import type { ProjectionListProps } from "./ProjectionList.types";
import styles from "./ProjectionList.module.css";

export function ProjectionList({ rows, receipts, onRemoveSegment }: ProjectionListProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const remove = (sourceId: string, segmentId: string) => {
    if (confirmingId !== segmentId) { setConfirmingId(segmentId); return; }
    setConfirmingId(null);
    onRemoveSegment(sourceId, segmentId);
  };
  return (
    <>
      {rows.length === 0 ? (
        <p className={styles.empty}>Aucune projection. Ajoute une période pour voir tes encaissements futurs dans le calendrier.</p>
      ) : (
        <ul className={styles.sources}>
          {rows.map((r) => (
            <li key={r.sourceId} className={styles.source}>
              <div className={styles.sourceHead}>
                <h3 className={styles.name}>{r.sourceName}</h3>
                <span className={styles.lag}>Paiement : {BASCULE_FR.lags[r.lag].toLowerCase()}</span>
              </div>
              <ul className={styles.segments}>
                {r.segments.map((s) => (
                  <li
                    key={s.id}
                    className={styles.segment}
                    onKeyDown={(e) => { if (e.key === "Escape") setConfirmingId(null); }}
                    onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setConfirmingId(null); }}
                  >
                    <span className="num">
                      Du {formatDay(s.from)} {s.to ? `au ${formatDay(s.to)}` : "sans fin"} : {formatMoney(s.monthlyAmount, s.currency)} / mois
                    </span>
                    {confirmingId === s.id ? (
                      <button type="button" className={styles.confirm} onClick={() => remove(r.sourceId, s.id)}>Confirmer la suppression</button>
                    ) : (
                      <button type="button" className={styles.remove} aria-label="Supprimer la période" onClick={() => remove(r.sourceId, s.id)}>
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {receipts.length > 0 && (
        <div className={styles.next}>
          <h3 className={styles.name}>Prochains encaissements projetés</h3>
          <ul className={styles.receipts}>
            {receipts.map((x) => (
              <li key={x.key} className={styles.receipt}>
                <KindTag kind="projected" />
                <span className={styles.what}>{x.month} · {x.sourceName}</span>
                <span className="num">{formatMoney(x.amount, x.currency)}{x.currency !== "EUR" ? ` (${formatEur(x.eur)})` : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
