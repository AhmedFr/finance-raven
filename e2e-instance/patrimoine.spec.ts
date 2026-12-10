import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RELEVES_TEXTS } from "./constants";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { addAsset, assetCard, openAssets, readAssetValue } from "../e2e/support/patrimoine.assets";
import { ASSET } from "../e2e/support/patrimoine.constants";
import { FILES } from "../e2e/support/releves.constants";
import { fixturePath } from "../e2e/support/releves.fixtures";

interface ServerAsset {
  label: string;
  kind: string;
  valueHistory: Array<{ date: string; amount: number }>;
}

async function readServerAssets(page: Page): Promise<ServerAsset[]> {
  const response = await page.request.get(RELEVES_TEXTS.stateApi);
  expect(response.ok()).toBe(true);
  const state = (await response.json()) as { data: { patrimoine?: { assets: ServerAsset[] } } | null };
  return state.data?.patrimoine?.assets ?? [];
}

test("Patrimoine on an instance: an asset is stored in the state document and survives a reload", async ({ page }) => {
  await ensureSession(page);
  await importBackupFile(page, fixturePath(FILES.baseBackup));
  await page.goto("/");
  await waitForReady(page);

  await openAssets(page);
  await addAsset(page);
  await expect
    .poll(async () => (await readServerAssets(page)).find((a) => a.label === ASSET.label)?.valueHistory[0]?.amount, { timeout: 15_000 })
    .toBe(ASSET.firstAmount);

  await page.reload();
  await waitForReady(page);
  await expect(assetCard(page, ASSET.label)).toHaveCount(1);
  await expect.poll(() => readAssetValue(page)).toBe(ASSET.firstAmount);
});
