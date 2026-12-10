import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { AccountLineView } from "./AccountLineView";
import type { AccountsCardProps } from "./AccountsCard.types";
import styles from "./AccountsCard.module.css";

export function AccountsCard({ lines }: AccountsCardProps) {
  return (
    <Card title="Comptes" tone="white">
      {lines.length === 0 ? (
        <p className={styles.empty}>Aucun compte pour le moment.</p>
      ) : (
        <ul className={styles.list}>
          {lines.map((l) => <AccountLineView key={l.accountId} line={l} />)}
        </ul>
      )}
      <Link to="/donnees/comptes" className={styles.link}>Gérer les comptes</Link>
    </Card>
  );
}
