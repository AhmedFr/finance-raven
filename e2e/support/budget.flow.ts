import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { BAKERY, CASINO, DEC, GROCERIES, GROCERIES_TARGET, NOV } from "./budget.constants";
import { eurRe } from "./budget.amounts";
import { importDecember, importNovember } from "./budget.import";
import { addDebt, addSubscription, confirmRepayment, confirmSubscriptionLink, debtCard, expectDebtRemaining, expectSubscriptionPaid } from "./budget.links";
import { expectDecemberFigures } from "./budget.month";
import { openBudget, openCategories, openDebts } from "./budget.nav";
import { createRuleFromQueue, createRuleFromSheet, setCategoryTarget } from "./budget.rules";

export async function runBudgetFlow(page: Page): Promise<void> {
  await importNovember(page);
  await createRuleFromSheet(page, CASINO.label, GROCERIES, CASINO.match);
  await createRuleFromQueue(page, NOV, BAKERY.label, GROCERIES, BAKERY.match);
  await openCategories(page);
  await setCategoryTarget(page, GROCERIES, GROCERIES_TARGET);
  await expect(page.getByTestId("category-row").filter({ hasText: GROCERIES })).toContainText(eurRe(GROCERIES_TARGET));
  await importDecember(page);
  await openBudget(page, DEC);
  await expectDecemberFigures(page);
  await addSubscription(page);
  await openBudget(page, DEC);
  await confirmSubscriptionLink(page);
  await expectSubscriptionPaid(page);
  await addDebt(page);
  await confirmRepayment(page);
  await expectDebtRemaining(page);
}

export async function expectFlowPersisted(page: Page): Promise<void> {
  await openDebts(page);
  await expectDebtRemaining(page);
  await expect(debtCard(page)).toHaveCount(1);
  await openBudget(page, DEC);
  await expectDecemberFigures(page);
  await expectSubscriptionPaid(page);
}
