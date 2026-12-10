import { Wallet } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { LoadError } from "../../patrimoine/LoadError";
import { UNAVAILABLE_OFFLINE } from "../../patrimoine/messages";
import { formatAmount, formatNegated } from "../../patrimoine/money";
import { StatRows } from "../StatRows";
import styles from "../tileLink.module.css";
import type { AvailableTileProps } from "./AvailableTile.types";

export function AvailableTile({ available, loaded, error = false, unavailable = false, hasAccounts = true, onRetry }: AvailableTileProps) {
  const rows = [
    { label: "Soldes", value: formatAmount(available.accountsTotal) },
    { label: "Réserve fiscale", value: formatNegated(available.reserved) },
    { label: "Caisses affectées", value: formatNegated(available.allocated) },
  ];
  return (
    <div className={styles.slot} data-testid="dashboard-available">
      <Card icon={Wallet} title="Disponible réel" tone="white">
        {loaded && !hasAccounts ? (
          <>
            <p className={styles.empty}>Ajoute un compte pour voir ton disponible réel.</p>
            <Link to="/donnees/comptes" className={styles.link}>Ajouter un compte</Link>
          </>
        ) : loaded ? (
          <>
            <p className={styles.total} data-testid="available-total">{formatAmount(available.available)}</p>
            <StatRows rows={rows} />
          </>
        ) : unavailable ? (
          <p className={styles.empty}>{UNAVAILABLE_OFFLINE}</p>
        ) : error && onRetry ? (
          <LoadError subject="le disponible" onRetry={onRetry} />
        ) : (
          <p className={styles.empty}>Calcul en cours…</p>
        )}
        <Link to="/caisses" className={styles.link}>Voir les caisses</Link>
      </Card>
    </div>
  );
}
