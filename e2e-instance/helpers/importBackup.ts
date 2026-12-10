import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { TEXTS } from "../constants";
import { waitForReady } from "./instanceSession";

export async function importBackupFile(page: Page, file: string): Promise<void> {
  await page.goto("/");
  await waitForReady(page);
  if (!/\/decouvrir/.test(page.url())) {
    await page.goto("/reglages");
    await waitForReady(page);
  }
  await page.locator("input[type=file]").setInputFiles(file);
  await page.getByRole("button", { name: TEXTS.importConfirm, exact: true }).click();
  await expect(page.getByText(TEXTS.imported)).toBeVisible();
}
