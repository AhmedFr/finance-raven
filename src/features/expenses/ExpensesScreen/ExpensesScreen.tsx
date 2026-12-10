import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { ExpenseKpis } from "../ExpenseKpis";
import { PurchaseSection } from "../PurchaseSection";
import { PurchaseSheet } from "../PurchaseSheet";
import type { PurchaseSheetState } from "../PurchaseSheet";
import { ScopeFilter } from "../ScopeFilter";
import { SubscriptionsSection } from "../SubscriptionsSection";
import { UpcomingChanges } from "../UpcomingChanges";
import { EXPENSES_FR } from "../../../i18n/expenses";
import { useExpenseLinks } from "../useExpenseLinks";
import { useExpensesModel } from "../useExpensesModel";
import styles from "./ExpensesScreen.module.css";

export function ExpensesScreen() {
  const m = useExpensesModel();
  const links = useExpenseLinks(m.today);
  const [sheet, setSheet] = useState<PurchaseSheetState>({ mode: "closed" });
  const close = useCallback(() => setSheet({ mode: "closed" }), []);

  return (
    <>
      <ScreenHeader eyebrow="Achats et abonnements" title="Dépenses" intro={<PageIntro id="depenses" />}>
        <Link to="/budget/categories" className={styles.manage}>{EXPENSES_FR.manageCategories}</Link>
      </ScreenHeader>
      <ScopeFilter value={m.filter} onChange={m.setFilter} />
      <ExpenseKpis kpis={m.kpis} />
      <UpcomingChanges changes={m.upcoming} />
      <SubscriptionsSection subscriptions={m.subscriptions} today={m.today} fx={m.fx} paidIds={links.paidSubscriptionIds} />
      <PurchaseSection groups={m.purchaseGroups} fx={m.fx} linkedIds={links.linkedPurchaseIds} onAdd={() => setSheet({ mode: "new" })} onOpen={(id) => setSheet({ mode: "edit", id })} />
      <PurchaseSheet state={sheet} defaultDate={m.today} onClose={close} />
    </>
  );
}
