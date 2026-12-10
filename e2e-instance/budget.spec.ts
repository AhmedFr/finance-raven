import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { BUDGET_API } from "./budget.constants";
import { FIXED_NOW } from "../e2e/support/budget.constants";
import { expectFlowPersisted, runBudgetFlow } from "../e2e/support/budget.flow";
import { fixturePath } from "../e2e/support/releves.fixtures";
import { FILES } from "../e2e/support/releves.constants";

test.describe.configure({ timeout: 300_000 });

interface ServerTransaction {
  rawLabel: string;
  categoryId: string | null;
  categoryRuleId: string | null;
  expenseRef: string | null;
}

interface ServerState {
  data: { budget: { rules: Array<{ match: string }>; categories: Array<{ id: string; monthlyTarget: number | null }>; debts: Array<{ creditor: string; repayments: unknown[] }> } } | null;
}

async function serverTransactions(page: Page): Promise<ServerTransaction[]> {
  const response = await page.request.get(BUDGET_API.transactions);
  return ((await response.json()) as { transactions: ServerTransaction[] }).transactions;
}

async function serverBudget(page: Page): Promise<NonNullable<ServerState["data"]>["budget"] | undefined> {
  const state = (await (await page.request.get(BUDGET_API.state)).json()) as ServerState;
  return state.data?.budget;
}

async function categoriesAndLinksSaved(page: Page): Promise<boolean> {
  const transactions = await serverTransactions(page);
  const ruled = transactions.filter((t) => t.categoryRuleId !== null && t.categoryId === "courses");
  const linked = transactions.filter((t) => t.expenseRef?.startsWith("subscription:"));
  return ruled.length === 5 && linked.length === 1;
}

async function budgetSaved(page: Page): Promise<boolean> {
  const budget = await serverBudget(page);
  if (!budget) return false;
  const groceries = budget.categories.find((c) => c.id === "courses");
  const debt = budget.debts.find((d) => d.creditor === "Banque Exemple");
  return budget.rules.length === 2 && groceries?.monthlyTarget === 300 && debt?.repayments.length === 1;
}

test("Budget on an instance: rules, target, links and debt are stored by the server and survive a reload", async ({ page }) => {
  await ensureSession(page);
  await importBackupFile(page, fixturePath(FILES.baseBackup));
  await page.goto("/");
  await waitForReady(page);
  await page.clock.setFixedTime(FIXED_NOW);
  await page.reload();
  await waitForReady(page);
  expect(await serverTransactions(page)).toHaveLength(0);

  await runBudgetFlow(page);

  await expect.poll(() => categoriesAndLinksSaved(page), { timeout: 20_000 }).toBe(true);
  await expect.poll(() => budgetSaved(page), { timeout: 20_000 }).toBe(true);

  await page.reload();
  await waitForReady(page);
  await expectFlowPersisted(page);
});
