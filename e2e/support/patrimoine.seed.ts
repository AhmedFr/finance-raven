import type { Page } from "@playwright/test";
import { TODAY } from "./patrimoine.constants";
import { MONTH_IMPORTS } from "./releves.constants";
import { importAll, openImportScreen } from "./releves.import";
import { seedBaseBackupLocal } from "./releves.seed";

export async function seedStatements(page: Page): Promise<void> {
  await page.clock.setFixedTime(TODAY);
  await seedBaseBackupLocal(page);
  await openImportScreen(page);
  await importAll(page, MONTH_IMPORTS);
}
