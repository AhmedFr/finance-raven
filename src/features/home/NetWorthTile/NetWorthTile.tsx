import { Landmark } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { LoadError } from "../../patrimoine/LoadError";
import { NO_ACCOUNT_NOTE, UNAVAILABLE_OFFLINE } from "../../patrimoine/messages";
import { formatAmount, formatNegated } from "../../patrimoine/money";
import { StatRows } from "../StatRows";
import styles from "../tileLink.module.css";
import type { NetWorthTileProps } from "./NetWorthTile.types";

export function NetWorthTile({ netWorth, loaded, error = false, unavailable = false, onRetry }: NetWorthTileProps) {
  const rows = [
    { label: "Soldes des comptes", value: formatAmount(netWorth.accountsTotal), testId: "networth-accounts" },
    { label: "Biens", value: formatAmount(netWorth.assetsTotal), testId: "networth-assets" },
    { label: "Dettes", value: formatNegated(netWorth.debtsTotal), testId: "networth-debts" },
    { label: "Impôts dus", value: formatNegated(netWorth.taxesDue.total), testId: "networth-taxes" },
  ];
  return (
    <div className={styles.slot} data-testid="dashboard-networth">
      <Card icon={Landmark} title="Patrimoine net" tone="white">
        {loaded ? (
          <>
            <p className={styles.total} data-testid="networth-total">{formatAmount(netWorth.total)}</p>
            <StatRows rows={rows} />
            {netWorth.accounts.length === 0 && <p className={styles.note}>{NO_ACCOUNT_NOTE}</p>}
            {netWorth.missingAccounts > 0 && (
              <p className={styles.note}>{netWorth.missingAccounts} compte{netWorth.missingAccounts > 1 ? "s" : ""} sans solde</p>
            )}
          </>
        ) : unavailable ? (
          <p className={styles.empty}>{UNAVAILABLE_OFFLINE}</p>
        ) : error && onRetry ? (
          <LoadError subject="le patrimoine" onRetry={onRetry} />
        ) : (
          <p className={styles.empty}>Calcul en cours…</p>
        )}
        <Link to="/patrimoine" className={styles.link}>Voir le patrimoine</Link>
      </Card>
    </div>
  );
}
