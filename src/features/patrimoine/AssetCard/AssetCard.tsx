import { useId } from "react";
import { ChevronRight } from "lucide-react";
import { ASSET_KIND_LABELS, latestAssetValue } from "../../../domain/assets";
import { formatDay } from "../../../domain/format/format";
import { formatAmount } from "../money";
import type { AssetCardProps } from "./AssetCard.types";
import styles from "./AssetCard.module.css";

export function AssetCard({ asset, onOpen }: AssetCardProps) {
  const latest = latestAssetValue(asset);
  const uid = useId();
  return (
    <button type="button" className={styles.card} data-testid="asset-card" aria-label={asset.label} aria-describedby={`${uid}-kind ${uid}-value ${uid}-date`} onClick={() => onOpen(asset.id)}>
      <span className={styles.main}>
        <span className={styles.name}>{asset.label}</span>
        <span id={`${uid}-kind`} className={styles.kind}>{ASSET_KIND_LABELS[asset.kind]}</span>
      </span>
      <span className={styles.value}>
        <span id={`${uid}-value`} className={styles.amount} data-testid="asset-value">{latest ? formatAmount(latest.amount) : "Valeur inconnue"}</span>
        {latest && <span id={`${uid}-date`} className={styles.date}>{formatDay(latest.date)}</span>}
      </span>
      <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
    </button>
  );
}
