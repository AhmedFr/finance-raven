import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { BUDGET_TEXTS } from "./budget.constants";
import { openBudget } from "./budget.nav";
import { openTransactions } from "./releves.reconcile";

export async function createRuleFromSheet(page: Page, title: string, category: string, expectedMatch: string): Promise<void> {
  await openTransactions(page);
  await page.getByRole("button", { name: BUDGET_TEXTS.transactionRow(title) }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("combobox", { name: BUDGET_TEXTS.categoryGroup }).selectOption({ label: category });
  await expect(dialog.getByRole("textbox", { name: BUDGET_TEXTS.matchField })).toHaveValue(expectedMatch);
  await dialog.getByRole("button", { name: BUDGET_TEXTS.alwaysHere, exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const row = page.getByTestId("transaction-row").filter({ hasText: title });
  await expect(row.getByTestId("category-badge")).toHaveText(category);
}

export async function createRuleFromQueue(page: Page, month: string, title: string, category: string, expectedMatch: string): Promise<void> {
  await openBudget(page, month);
  const queue = page.getByTestId("uncategorized-queue");
  await expect(queue).toBeVisible();
  const current = queue.getByTestId("uncategorized-item");
  for (let guard = 0; guard < 30; guard++) {
    if ((await current.innerText()).includes(title)) break;
    await queue.getByRole("button", { name: BUDGET_TEXTS.skip, exact: true }).click();
  }
  await expect(current).toContainText(title);
  await queue.getByRole("checkbox", { name: BUDGET_TEXTS.alwaysHereQueue }).check();
  await expect(queue.getByRole("textbox", { name: BUDGET_TEXTS.matchField })).toHaveValue(expectedMatch);
  await queue.getByRole("group", { name: BUDGET_TEXTS.chipsGroup }).getByRole("button", { name: category, exact: true }).click();
  await expect(page.getByText(BUDGET_TEXTS.ruleToast).first()).toBeVisible();
}

export async function setCategoryTarget(page: Page, category: string, target: number): Promise<void> {
  await page.getByRole("button", { name: BUDGET_TEXTS.editCategory(category), exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(BUDGET_TEXTS.targetField).fill(String(target));
  await dialog.getByRole("button", { name: BUDGET_TEXTS.save, exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
