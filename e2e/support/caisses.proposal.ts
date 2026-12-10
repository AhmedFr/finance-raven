import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { CAISSES_TEXTS } from "./caisses.constants";
import { parseAmount } from "./caisses.amounts";

export const proposalSheet = (page: Page, title: string): Locator =>
  page.getByRole("dialog").filter({ hasText: title });

export async function waitForSheet(page: Page, title: string): Promise<Locator> {
  const sheet = proposalSheet(page, title);
  await expect(sheet).toBeVisible();
  await expect(sheet.getByTestId("split-line").first()).toBeVisible();
  return sheet;
}

export async function readLines(sheet: Locator): Promise<Record<string, number>> {
  const lines = sheet.getByTestId("split-line");
  const result: Record<string, number> = {};
  const count = await lines.count();
  for (let index = 0; index < count; index += 1) {
    const input = lines.nth(index).locator("input").first();
    const name = await input.evaluate((node) => {
      const element = node as HTMLInputElement;
      return element.labels?.[0]?.textContent ?? element.getAttribute("aria-label") ?? "";
    });
    result[name.trim().replace(/^Montant pour /, "")] = parseAmount(await input.inputValue());
  }
  return result;
}

export async function readUnallocated(sheet: Locator): Promise<number> {
  const text = await sheet.getByTestId("split-unallocated").innerText();
  return parseAmount(text.replace("Non affecté", ""));
}

export async function readTransfers(sheet: Locator): Promise<string[]> {
  return sheet.getByTestId("transfer-line").allInnerTexts();
}

export async function expectReceiptSheet(page: Page, expected: Record<string, number>): Promise<Locator> {
  const sheet = await waitForSheet(page, CAISSES_TEXTS.receiptTitle);
  await expect.poll(() => readLines(sheet)).toEqual(expected);
  await expect.poll(() => readUnallocated(sheet)).toBe(0);
  return sheet;
}

export async function validateSheet(page: Page, sheet: Locator, button: string, toast: string): Promise<void> {
  await sheet.getByRole("button", { name: button, exact: true }).click();
  await expect(page.getByText(toast).first()).toBeVisible();
  await expect(sheet).toBeHidden();
}
