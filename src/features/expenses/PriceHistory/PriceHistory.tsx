import { Trash2 } from "lucide-react";
import type { PriceHistoryProps } from "./PriceHistory.types";
import { Button } from "../../../components/Button";
import { formatPrice } from "../../../domain/expenses";
import { formatDay } from "../../../domain/format/format";
import styles from "./PriceHistory.module.css";

export function PriceHistory({ prices, today, onRemove }: PriceHistoryProps) {
  return (
    <section className={styles.section}>
      <h3 className={styles.title}>Historique des tarifs</h3>
      <ul className={styles.list} aria-label="Historique des tarifs">
        {prices.map((p) => (
          <li key={p.id} className={styles.item}>
            <span className={styles.text}>
              Depuis le {formatDay(p.from)} : {formatPrice(p)}{p.planLabel ? ` (${p.planLabel})` : ""}
            </span>
            {p.from > today && prices.length > 1 && (
              <Button variant="ghost" size="sm" onClick={() => onRemove(p.id)}>
                <Trash2 size={16} aria-hidden="true" />
                Supprimer le tarif du {formatDay(p.from)}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
