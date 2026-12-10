import { Card } from "../../../../components/Card";
import { AUTO_SHARE_TARGET } from "../../../../domain/budget";
import type { AutoShareCardProps } from "./AutoShareCard.types";
import styles from "./AutoShareCard.module.css";

export function AutoShareCard({ share }: AutoShareCardProps) {
  const percent = share.share === null ? null : Math.round(share.share * 100);
  return (
    <Card title="Classement automatique">
      <div data-testid="auto-share" className={styles.body}>
        <strong className={`${styles.big} num`}>
          {percent === null ? "Pas encore de transaction ce mois-ci" : `${percent} % classées automatiquement`}
        </strong>
        <span className={styles.sub}>Objectif {Math.round(AUTO_SHARE_TARGET * 100)} %</span>
        <ul className={styles.counts}>
          <li>{share.auto} auto</li>
          <li>{share.manual} à la main</li>
          <li>{share.uncategorized} à classer</li>
        </ul>
      </div>
    </Card>
  );
}
