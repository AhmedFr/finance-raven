import { Button } from "../../../../components/Button";
import type { RuleApplyOfferProps } from "./RuleApplyOffer.types";
import styles from "./RuleApplyOffer.module.css";

export function RuleApplyOffer({ count, busy = false, onApply }: RuleApplyOfferProps) {
  if (count <= 0) return null;
  return (
    <div className={styles.offer} data-testid="rule-apply-offer">
      <p>Cette règle s'applique aussi à des transactions passées.</p>
      <Button variant="primary" disabled={busy} onClick={onApply}>
        Appliquer à {count} {count > 1 ? "transactions" : "transaction"}
      </Button>
    </div>
  );
}
