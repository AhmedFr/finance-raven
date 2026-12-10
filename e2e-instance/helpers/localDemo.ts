import { expect } from "@playwright/test";
import type { Page, TestInfo } from "@playwright/test";
import { LOCAL_URL, TEXTS } from "../constants";

export async function loadLocalDemo(page: Page): Promise<void> {
  await page.addInitScript(() => Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }));
  await page.goto(`${LOCAL_URL}/bienvenue`);
  await page.getByRole("button", { name: TEXTS.demoButton }).click();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
}

export async function exportLocalBackup(page: Page, testInfo: TestInfo, name = "demo-backup.json"): Promise<string> {
  await page.goto(`${LOCAL_URL}/reglages`);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: TEXTS.exportJson }).click();
  const path = testInfo.outputPath(name);
  await (await download).saveAs(path);
  return path;
}
