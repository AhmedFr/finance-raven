import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { CAISSES_TEXTS, EXAMPLE_GROSS, RECEIPT_LINES } from "./caisses.constants";
import { parseAmount } from "./caisses.amounts";

export async function expectLiveExample(page: Page): Promise<void> {
  await page.goto("/caisses/regle");
  await page.getByLabel(CAISSES_TEXTS.exampleField, { exact: true }).fill(String(EXAMPLE_GROSS));
  const lines = page.getByTestId("example-line");
  for (const [label, value] of Object.entries(RECEIPT_LINES)) {
    const line = lines.filter({ hasText: label });
    await expect(line).toHaveCount(1);
    await expect.poll(async () => parseAmount((await line.innerText()).replace(label, ""))).toBe(value);
  }
  await expect.poll(async () => parseAmount(await page.getByTestId("example-unallocated").innerText())).toBe(0);
}
