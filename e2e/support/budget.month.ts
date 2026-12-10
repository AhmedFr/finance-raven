import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { AUTO_SHARE_DEC, GROCERIES, GROCERIES_DEC_ACTUAL, GROCERIES_TARGET } from "./budget.constants";
import { eurRe } from "./budget.amounts";

export const budgetLine = (page: Page, label: string) => page.locator(`[data-testid="budget-line"][aria-label="${label}"]`);

export async function expectDecemberFigures(page: Page): Promise<void> {
  const line = budgetLine(page, GROCERIES);
  await expect(line).toContainText(eurRe(GROCERIES_DEC_ACTUAL));
  await expect(line).toContainText(eurRe(GROCERIES_TARGET));
  await expect(page.getByTestId("auto-share")).toContainText(new RegExp(`${AUTO_SHARE_DEC}\\s*%`));
}
