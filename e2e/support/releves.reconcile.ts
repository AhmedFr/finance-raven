import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RECEIPT_LABEL, TEXTS, URSSAF_PERIOD_SWITCH } from "./releves.constants";
import { readCount } from "./releves.counts";

export async function openTransactions(page: Page): Promise<void> {
  await page.goto("/donnees/transactions");
  await expect(page.getByTestId("transactions-count")).toBeVisible();
}

export const transactionCount = (page: Page): Promise<number> => readCount(page.getByTestId("transactions-count"));

export async function expectTransferRows(page: Page): Promise<void> {
  await page.getByLabel(TEXTS.transfersFilter).check();
  const rows = page.getByTestId("transaction-row");
  await expect(rows).toHaveCount(2);
  await expect(page.getByTestId("transfer-badge")).toHaveCount(2);
  await expect(rows.filter({ hasText: TEXTS.transferBadge })).toHaveCount(2);
  await page.getByLabel(TEXTS.transfersFilter).uncheck();
}

export async function confirmSuggestion(page: Page, pattern: RegExp): Promise<void> {
  const card = page.getByTestId("suggestion").filter({ hasText: pattern });
  await expect(card).toHaveCount(1);
  await card.getByRole("button", { name: TEXTS.confirm, exact: true }).click();
  await expect(page.getByText(TEXTS.toastMatched).first()).toBeVisible();
  await expect(card).toHaveCount(0);
}

export async function selectYear(page: Page, year: number): Promise<void> {
  const button = page.getByRole("group", { name: TEXTS.yearGroup }).getByRole("button", { name: String(year), exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
}

export async function expectReceiptReceived(page: Page): Promise<void> {
  await page.goto("/encaissements");
  await selectYear(page, 2026);
  const row = page.getByRole("button").filter({ hasText: RECEIPT_LABEL });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(TEXTS.received);
}

export async function expectUrssafPaid(page: Page, expected: boolean): Promise<void> {
  await page.goto("/impots");
  await selectYear(page, 2026);
  const toggle = page.getByRole("switch", { name: URSSAF_PERIOD_SWITCH });
  await expect(toggle).toBeVisible();
  if (expected) await expect(toggle).toBeChecked();
  else await expect(toggle).not.toBeChecked();
}
