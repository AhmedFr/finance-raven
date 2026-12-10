import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";
import { mainNav } from "./support/nav";

const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (!b) throw new Error("element has no bounding box");
  return b;
};

test.beforeEach(async ({ page }) => {
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
});

test("entry drawer date input matches the other inputs", async ({ page }) => {
  await page.goto("/encaissements");
  await page.getByRole("button", { name: "Ajouter un encaissement" }).click();
  const dialog = page.getByRole("dialog");
  const date = await box(dialog.getByLabel("Date d'encaissement"));
  const amount = await box(dialog.getByLabel("Montant facturé"));
  const panel = await box(dialog);
  expect(Math.abs(date.height - amount.height)).toBeLessThanOrEqual(2);
  expect(date.x + date.width).toBeLessThanOrEqual(panel.x + panel.width);
});

test("settings creation date input matches the next input", async ({ page }) => {
  await page.goto("/reglages");
  const date = await box(page.getByLabel("Date de création"));
  const next = await box(page.getByRole("combobox", { name: /Déclaration URSSAF/ }));
  expect(Math.abs(date.height - next.height)).toBeLessThanOrEqual(2);
  const viewport = page.viewportSize();
  expect(date.x + date.width).toBeLessThanOrEqual(viewport?.width ?? Infinity);
});

test("entry badge tiles share one row at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/encaissements");
  const tiles = page.locator("li").first().getByTestId("amount-badge");
  await expect(tiles).toHaveCount(3);
  const ys = [await box(tiles.nth(0)), await box(tiles.nth(1)), await box(tiles.nth(2))].map((b) => b.y);
  expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(2);
});

const DOCK_LINKS = 4;

test("depenses has no horizontal overflow and the dock of four links and Plus fits at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/depenses");
  await expect(page.getByRole("heading", { name: "Dépenses", level: 1 })).toBeVisible();
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(360);
  const dock = mainNav(page);
  const links = dock.getByRole("link");
  await expect(links).toHaveCount(DOCK_LINKS);
  const more = dock.getByRole("button", { name: "Plus", exact: true });
  await expect(more).toHaveCount(1);
  const boxes = [];
  for (let i = 0; i < DOCK_LINKS; i++) boxes.push(await box(links.nth(i)));
  boxes.push(await box(more));
  for (const b of boxes) {
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);
  }
  const ys = boxes.map((b) => b.y);
  expect(Math.max(...ys) - Math.min(...ys)).toBeLessThanOrEqual(2);
});

test("new screens have no horizontal overflow at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of ["/", "/patrimoine", "/patrimoine/biens", "/echeances"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

for (const width of [360, 390]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`no dock label is truncated at ${width}px in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme });
      await page.goto("/depenses");
      await expect(page.getByRole("heading", { name: "Dépenses", level: 1 })).toBeVisible();
      const items = mainNav(page).locator("a, button");
      await expect(items).toHaveCount(DOCK_LINKS + 1);
      for (let i = 0; i < DOCK_LINKS + 1; i++) {
        const label = items.nth(i).locator("span").first();
        const m = await label.evaluate((el) => ({ text: el.textContent, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
        expect(m.scrollWidth, `dock label "${m.text}" is truncated at ${width}px in ${colorScheme}`).toBeLessThanOrEqual(m.clientWidth);
      }
    });
  }
}

for (const route of ["/budget", "/budget/categories", "/budget/dettes"]) {
  test(`${route} has no horizontal overflow at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(route);
    await expect(page.getByRole("navigation", { name: "Sections Budget" })).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(360);
  });
}
