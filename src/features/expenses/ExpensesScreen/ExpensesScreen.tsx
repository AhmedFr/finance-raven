import { useCallback, useState } from "react";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { ExpenseKpis } from "../ExpenseKpis";
import { PurchaseSection } from "../PurchaseSection";
import { PurchaseSheet } from "../PurchaseSheet";
import type { PurchaseSheetState } from "../PurchaseSheet";
import { ScopeFilter } from "../ScopeFilter";
import { SubscriptionsSection } from "../SubscriptionsSection";
import { UpcomingChanges } from "../UpcomingChanges";
import { useExpensesModel } from "../useExpensesModel";

export function ExpensesScreen() {
  const m = useExpensesModel();
  const [sheet, setSheet] = useState<PurchaseSheetState>({ mode: "closed" });
  const close = useCallback(() => setSheet({ mode: "closed" }), []);

  return (
    <>
      <ScreenHeader eyebrow="Achats et abonnements" title="Dépenses" />
      <ScopeFilter value={m.filter} onChange={m.setFilter} />
      <ExpenseKpis kpis={m.kpis} />
      <UpcomingChanges changes={m.upcoming} />
      <SubscriptionsSection subscriptions={m.subscriptions} today={m.today} fx={m.fx} />
      <PurchaseSection groups={m.purchaseGroups} fx={m.fx} onAdd={() => setSheet({ mode: "new" })} onOpen={(id) => setSheet({ mode: "edit", id })} />
      <PurchaseSheet state={sheet} defaultDate={m.today} onClose={close} />
    </>
  );
}
