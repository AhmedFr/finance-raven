import { expect, test } from "@playwright/test";
import { ASSET, ID, LATER_TODAY, PATRIMOINE_TEXTS as T } from "./support/patrimoine.constants";
import { addAsset, addValue, deleteAsset, openAssets, openPatrimoine, readAssetValue } from "./support/patrimoine.assets";
import { expectedTotalCents, openDashboard, readNetWorthFigures } from "./support/patrimoine.dashboard";
import { readEuros, toCents } from "./support/money";
import { seedStatements } from "./support/patrimoine.seed";

test.describe.configure({ timeout: 240_000 });

test("Patrimoine: dashboard arithmetic, assets CRUD, deadlines and missing statement alert", async ({ page }) => {
  await seedStatements(page);

  await openDashboard(page);
  const figures = await readNetWorthFigures(page);
  expect(toCents(figures.total)).toBe(expectedTotalCents(figures));
  expect(figures.accounts).not.toBe(0);
  await expect(page.getByTestId(ID.available)).toBeVisible();

  await expect(page.getByTestId(ID.deadlines)).toBeVisible();
  await expect(page.getByTestId(ID.deadlines).getByTestId(ID.deadlineItem).first()).toBeVisible();
  await expect(page.getByText(T.novemberStatementCheck)).toHaveCount(0);

  await openPatrimoine(page);
  const before = await readEuros(page.getByTestId(ID.patrimoineTotal));
  expect(toCents(before)).toBe(toCents(figures.total));
  await expect(page.getByTestId(ID.patrimoineBreakdown)).toBeVisible();

  await openAssets(page);
  await expect(page.getByText(T.emptyAssets)).toBeVisible();
  await addAsset(page);
  await expect.poll(() => readAssetValue(page)).toBe(ASSET.firstAmount);
  await addValue(page);
  await expect.poll(() => readAssetValue(page)).toBe(ASSET.secondAmount);

  await page.reload();
  await expect.poll(() => readAssetValue(page)).toBe(ASSET.secondAmount);

  await openPatrimoine(page);
  await expect
    .poll(async () => toCents(await readEuros(page.getByTestId(ID.patrimoineTotal))))
    .toBe(toCents(before + ASSET.secondAmount));

  await openDashboard(page);
  const withAsset = await readNetWorthFigures(page);
  expect(withAsset.assets).toBe(ASSET.secondAmount);
  expect(toCents(withAsset.total)).toBe(expectedTotalCents(withAsset));

  await page.goto("/echeances");
  await expect(page.getByRole("heading", { name: "Échéances", level: 1 })).toBeVisible();
  await expect(page.getByTestId(ID.deadlineItem).first()).toBeVisible();

  await openAssets(page);
  await deleteAsset(page);
  await expect(page.getByText(T.emptyAssets)).toBeVisible();
  await openPatrimoine(page);
  await expect
    .poll(async () => toCents(await readEuros(page.getByTestId(ID.patrimoineTotal))))
    .toBe(toCents(before));

  await page.clock.setFixedTime(LATER_TODAY);
  await page.goto("/");
  await expect(page.getByText(T.statementCheck).first()).toBeVisible();
});
