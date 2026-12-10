import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { FILES, TEXTS } from "./releves.constants";
import { fixturePath } from "./releves.fixtures";

export async function seedBaseBackupLocal(page: Page): Promise<void> {
  await page.goto("/decouvrir");
  await page.locator("input[type=file]").setInputFiles(fixturePath(FILES.baseBackup));
  await page.getByRole("button", { name: TEXTS.replace, exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
}
