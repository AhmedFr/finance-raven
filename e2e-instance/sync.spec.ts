import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { goToPage } from "./helpers/nav";
import { TEXTS } from "./constants";
import { newInstanceContext, newLocalContext } from "./helpers/contexts";
import { readFigure, readMainTextWithout } from "./helpers/figures";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { exportLocalBackup, loadLocalDemo } from "./helpers/localDemo";

const STATEMENT_TILES = ["dashboard-networth", "dashboard-available"];
const STATEMENT_DEPENDENT = [...STATEMENT_TILES, "check-control", "start-checklist"];

async function demoFile(browser: Parameters<typeof newLocalContext>[0], testInfo: Parameters<typeof exportLocalBackup>[1]) {
  const context = await newLocalContext(browser);
  const page = await context.newPage();
  await loadLocalDemo(page);
  const file = await exportLocalBackup(page, testInfo);
  await context.close();
  return file;
}

async function addPurchase(page: Page, label: string) {
  await goToPage(page, "Dépenses");
  await page.getByRole("button", { name: TEXTS.addPurchase }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel(TEXTS.purchaseLabel).fill(label);
  await dialog.getByLabel(TEXTS.purchaseAmount).fill("42");
  await dialog.getByRole("button", { name: TEXTS.purchaseSubmit, exact: true }).click();
  await expect(page.getByText(label)).toBeVisible();
}

async function waitForServerCopy(page: Page, label: string) {
  await expect
    .poll(async () => JSON.stringify(await (await page.request.get("/api/state")).json()), { timeout: 15_000 })
    .toContain(label);
}

test("a stale second device gets the conflict notice and the other device's data", async ({ browser }, testInfo) => {
  const file = await demoFile(browser, testInfo);
  const contextA = await newInstanceContext(browser);
  const pageA = await contextA.newPage();
  await ensureSession(pageA);
  await importBackupFile(pageA, file);
  const contextB = await newInstanceContext(browser);
  const pageB = await contextB.newPage();
  await ensureSession(pageB);
  await pageB.goto("/depenses");
  await waitForReady(pageB);

  const labelA = `Achat A ${Date.now()}`;
  const labelB = `Achat B ${Date.now()}`;
  await pageA.goto("/depenses");
  await waitForReady(pageA);
  await addPurchase(pageA, labelA);
  await waitForServerCopy(pageA, labelA);

  await addPurchase(pageB, labelB);
  await expect(pageB.getByText(TEXTS.conflict)).toBeVisible({ timeout: 15_000 });
  await expect(pageB.getByText(labelA)).toBeVisible();
  await expect(pageB.getByText(labelB)).toBeHidden();

  await contextA.close();
  await contextB.close();
});

test("offline after a first load shows the banner and the last figures", async ({ browser }, testInfo) => {
  const file = await demoFile(browser, testInfo);
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  await ensureSession(page);
  await importBackupFile(page, file);

  await page.goto("/");
  await waitForReady(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  await readFigure(page, "", "/");
  const online = await readMainTextWithout(page, STATEMENT_DEPENDENT);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId("offline-banner")).toHaveText(TEXTS.offlineBanner);
  await waitForReady(page);
  const offline = await readMainTextWithout(page, STATEMENT_DEPENDENT);
  expect(offline).toBe(online);
  for (const id of STATEMENT_TILES) await expect(page.getByTestId(id)).toContainText("Soldes indisponibles hors ligne.");

  await context.setOffline(false);
  await context.close();
});

test("an edit followed at once by a reload is kept on the page and on the server", async ({ browser }, testInfo) => {
  const file = await demoFile(browser, testInfo);
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  await ensureSession(page);
  await importBackupFile(page, file);
  await page.goto("/depenses");
  await waitForReady(page);

  const label = `Achat reload ${Date.now()}`;
  await addPurchase(page, label);
  await page.reload();
  await waitForReady(page);
  await expect(page.getByText(label)).toBeVisible();
  await waitForServerCopy(page, label);

  await context.close();
});
