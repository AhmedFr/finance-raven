import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { formatDay } from "../../../domain/format/format";
import { ASSET_KIND_LABELS } from "../../../domain/assets";
import { formatAmount } from "../money";
import type { AssetsCardProps } from "./AssetsCard.types";
import styles from "./AssetsCard.module.css";

export function AssetsCard({ lines }: AssetsCardProps) {
  return (
    <Card title="Biens" tone="white">
      {lines.length === 0 ? (
        <p className={styles.empty}>Aucun bien enregistré.</p>
      ) : (
        <ul className={styles.list}>
          {lines.map((l) => (
            <li key={l.assetId} className={styles.item}>
              <span className={styles.name}>{l.label}</span>
              <span className={styles.amount}>{formatAmount(l.amount)}</span>
              <span className={styles.sub}>{ASSET_KIND_LABELS[l.kind]}{l.date ? ` au ${formatDay(l.date)}` : ""}</span>
            </li>
          ))}
        </ul>
      )}
      <Link to="/patrimoine/biens" className={styles.link}>Gérer les biens</Link>
    </Card>
  );
}
