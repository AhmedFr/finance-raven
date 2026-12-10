import { PiggyBank } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { envelopeBalances, fromCents, toCents } from "../../../domain/caisses";
import { useAppStore } from "../../../store/appStore";
import styles from "../CaissesCard/CaissesCard.module.css";
import { formatCents } from "../format";
import { usePendingRows } from "../model";

export function CaissesSummary() {
  const envelopes = useAppStore((s) => s.caisses.envelopes);
  const allocations = useAppStore((s) => s.caisses.allocations);
  const pending = usePendingRows();
  const total = useMemo(
    () => fromCents(Object.values(envelopeBalances(envelopes, allocations)).reduce((sum, v) => sum + toCents(v), 0)),
    [envelopes, allocations],
  );
  return (
    <Card icon={PiggyBank} title="Caisses" tone="white">
      <p className={styles.total} data-testid="caisses-total">{formatCents(total)} dans tes caisses</p>
      {pending.length > 0 && <p className={styles.line} data-testid="caisses-pending">{pending.length} à répartir</p>}
      <Link to="/caisses" className={styles.link}>Voir les caisses</Link>
    </Card>
  );
}
