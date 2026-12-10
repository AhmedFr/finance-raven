import { Plus } from "lucide-react";
import type { PurchaseSectionProps } from "./PurchaseSection.types";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { PurchaseGroup } from "../PurchaseGroup";
import styles from "./PurchaseSection.module.css";

export function PurchaseSection({ groups, fx, linkedIds, onAdd, onOpen }: PurchaseSectionProps) {
  return (
    <Card
      title="Achats"
      action={<Button variant="secondary" size="sm" onClick={onAdd}><Plus size={16} aria-hidden="true" />Ajouter un achat</Button>}
    >
      {groups.length === 0 ? (
        <p className={styles.empty}>Aucun achat pour l'instant.</p>
      ) : (
        <div className={styles.groups}>
          {groups.map((g) => <PurchaseGroup key={g.monthIndex} group={g} fx={fx} linkedIds={linkedIds} onOpen={onOpen} />)}
        </div>
      )}
    </Card>
  );
}
