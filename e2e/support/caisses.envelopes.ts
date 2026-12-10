import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { parseAmount } from "./caisses.amounts";

export async function openCaisses(page: Page): Promise<void> {
  await page.goto("/caisses");
  await expect(page.getByRole("heading", { name: "Caisses", level: 1 })).toBeVisible();
}

export const envelopeRow = (page: Page, label: string): Locator =>
  page.getByTestId("envelope-row").filter({ hasText: label });

export async function readEnvelopeAmount(page: Page, label: string): Promise<number> {
  const amount = envelopeRow(page, label).getByTestId("envelope-amount");
  await expect(amount).toBeVisible();
  return parseAmount(await amount.innerText());
}

export async function expectEnvelopeAmounts(page: Page, expected: Record<string, number>): Promise<void> {
  for (const [label, value] of Object.entries(expected)) {
    await expect.poll(() => readEnvelopeAmount(page, label), { message: label }).toBe(value);
  }
}

export async function openEnvelope(page: Page, label: string): Promise<void> {
  await openCaisses(page);
  await envelopeRow(page, label).first().click();
  await expect(page).toHaveURL(/\/caisses\/[^/]+$/);
  await expect(page.getByRole("heading", { name: label, level: 1 })).toBeVisible();
}
