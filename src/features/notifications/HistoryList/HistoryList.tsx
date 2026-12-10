import { CHANNEL_NAMES } from "../NotificationsSettings/NotificationsSettings.constants";
import { formatSentAt } from "./formatSentAt";
import styles from "./HistoryList.module.css";
import type { HistoryListProps } from "./HistoryList.types";

export function HistoryList({ items }: HistoryListProps) {
  return (
    <section className={styles.group} aria-label="Dernières notifications">
      <h3 className={styles.title}>Dernières notifications</h3>
      {items.length === 0 ? (
        <p className={styles.empty}>Aucune notification envoyée pour l'instant.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={`${item.key}-${item.sentAt}`} className={styles.item} data-testid="history-item">
              <span className={styles.name}>{item.title}</span>
              <span className={styles.meta}>
                {formatSentAt(item.sentAt)}
                {item.channels.length > 0 && ` · ${item.channels.map((c) => `${CHANNEL_NAMES[c.channel]} ${c.ok ? "ok" : "échec"}`).join(", ")}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
