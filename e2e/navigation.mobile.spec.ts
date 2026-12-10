import { expect, test } from "@playwright/test";
import { goToPage, mainNav, openSheet, sheet } from "./support/nav";
import { APPLICATION_GROUP, DOCK_LABELS, NAV_PAGES, SECTIONS, pagePathRe } from "./support/navigation.pages";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  await expect(page.getByTestId("keep-total")).toBeVisible();
});

test("dock has four tabs and the Plus button, and no sidebar", async ({ page }) => {
  const dock = mainNav(page);
  await expect(dock).toHaveCount(1);
  for (const label of DOCK_LABELS) await expect(dock.getByRole("link", { name: label, exact: true })).toBeVisible();
  await expect(dock.getByRole("link")).toHaveCount(DOCK_LABELS.length);
  await expect(dock.getByRole("button", { name: "Plus", exact: true })).toHaveAttribute("aria-haspopup", "dialog");
});

test("Plus opens the sheet with every section, Escape closes it", async ({ page }) => {
  await openSheet(page);
  const nav = sheet(page).getByRole("navigation", { name: "Toutes les pages" });
  await expect(nav).toBeVisible();
  for (const section of SECTIONS) await expect(nav.getByText(section, { exact: true }).first()).toBeVisible();
  for (const entry of NAV_PAGES) await expect(nav.getByRole("link", { name: entry.name, exact: true })).toHaveCount(1);
  await expect(nav.getByText(APPLICATION_GROUP, { exact: true })).toBeVisible();
  await expect(nav.getByRole("button", { name: "Guide", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet(page)).toBeHidden();
  await expect(mainNav(page).getByRole("button", { name: "Plus", exact: true })).toBeFocused();
});

for (const entry of NAV_PAGES) {
  test(`sheet reaches ${entry.name} in two taps`, async ({ page }) => {
    await openSheet(page);
    await sheet(page).getByRole("link", { name: entry.name, exact: true }).click();
    await expect(sheet(page)).toBeHidden();
    await expect(page).toHaveURL(pagePathRe(entry.path));
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, entry.path).toBeLessThanOrEqual(0);
  });
}

test("the sheet lists the Application group with Réglages, Notifications and Guide, and Guide opens the guide menu", async ({ page }) => {
  await openSheet(page);
  const nav = sheet(page).getByRole("navigation", { name: "Toutes les pages" });
  const application = nav.locator('[data-tour="sheet-group-application"]');
  await expect(application.getByRole("link", { name: "Réglages", exact: true })).toBeVisible();
  await expect(application.getByRole("link", { name: "Notifications", exact: true })).toBeVisible();
  await nav.getByRole("button", { name: "Guide", exact: true }).click();
  await expect(sheet(page)).toBeHidden();
  const guideMenu = page.getByRole("dialog", { name: "Guide" });
  await expect(guideMenu).toBeVisible();
  await expect(guideMenu.getByRole("button", { name: /^Faire le tour/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(guideMenu).toBeHidden();
});

test("the sheet marks only Calendrier on the route it shares with Bascule", async ({ page }) => {
  await page.goto("/bascule/calendrier");
  await openSheet(page);
  const nav = sheet(page).getByRole("navigation", { name: "Toutes les pages" });
  const current = nav.locator('a[aria-current="page"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText("Calendrier");
});

test("the dock and the sheet carry the tour anchors and the badges", async ({ page }) => {
  for (const id of ["overview", "pro", "perso", "caisses"]) await expect(page.locator(`[data-tour="dock-${id}"]`)).toBeVisible();
  await expect(page.locator('[data-tour="dock-more"]')).toBeVisible();
  await openSheet(page);
  const nav = sheet(page).getByRole("navigation", { name: "Toutes les pages" });
  for (const id of ["overview", "pro", "perso", "caisses", "patrimoine", "impots", "donnees"]) await expect(nav.locator(`[data-tour="sheet-group-${id}"]`)).toHaveCount(1);
  const described = nav.locator("a[aria-describedby]");
  await expect.poll(() => described.count()).toBeGreaterThan(0);
  const id = await described.first().getAttribute("aria-describedby");
  await expect(page.locator(`[id="${id}"]`)).toHaveText(/\d+ (en retard|à classer|à répartir|à faire)/);
});

test("goToPage uses the dock for a tab and the sheet for the others", async ({ page }) => {
  await goToPage(page, "Caisses");
  await expect(page).toHaveURL(/\/caisses/);
  await goToPage(page, "Biens");
  await expect(page).toHaveURL(/\/patrimoine\/biens/);
  await goToPage(page, "Accueil");
  await expect(page).toHaveURL(/\/$/);
});
