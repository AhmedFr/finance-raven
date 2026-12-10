import { test } from "@playwright/test";
import type { Page } from "@playwright/test";

test("README screenshots", async ({ page }) => {
  test.skip(!process.env.SCREENSHOTS, "run with pnpm screenshots");
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator('[data-hairline="piles"] svg path').first().waitFor({ state: "attached" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/screenshots/landing-mobile.png" });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "docs/screenshots/landing-desktop.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  await page.getByTestId("tour-offer").getByRole("button", { name: "Plus tard" }).click({ timeout: 1000 }).catch(() => undefined);
  await page
    .getByRole("button", { name: "Plus tard" })
    .and(page.locator(':not([data-testid="tour-offer"] *)'))
    .click({ timeout: 1000 })
    .catch(() => undefined);
  await page.screenshot({ path: "docs/screenshots/home-mobile.png" });
  await page.goto("/impots");
  await page.screenshot({ path: "docs/screenshots/taxes-mobile.png" });
  await page.goto("/encaissements");
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "docs/screenshots/entries-mobile.png" });
  await page.goto("/encaissements");
  await page.getByRole("button", { name: "Voir le net cumulé" }).waitFor();
  await page.screenshot({ path: "docs/screenshots/entries-scrolled-mobile.png" });
  await page.goto("/encaissements");
  await page.getByRole("button", { name: "Ajouter un encaissement" }).click();
  await page.getByRole("dialog").waitFor();
  await page.screenshot({ path: "docs/screenshots/entry-drawer-mobile.png" });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto("/");
  await page.screenshot({ path: "docs/screenshots/home-desktop.png" });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "docs/screenshots/home-mobile-dark.png" });
});

const SHOTS_DIR = process.env.SHOTS_DIR ?? "docs/screenshots";

const BASCULE_SECTIONS: Array<{ slug: string; path: string; ready: (page: Page) => Promise<void> }> = [
  { slug: "calendrier", path: "/bascule/calendrier", ready: (p) => p.getByTestId("exit-summary").waitFor() },
  { slug: "simulateur", path: "/bascule/simulateur", ready: (p) => p.getByTestId("status-result-micro").waitFor() },
  { slug: "activites", path: "/bascule/activites", ready: (p) => p.getByTestId("activity-row").first().waitFor() },
  { slug: "dossier", path: "/bascule/dossier", ready: (p) => p.getByTestId("dossier-result-micro").waitFor() },
];

const BASCULE_VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 860 },
];

test("Bascule screenshots", async ({ page }) => {
  test.skip(!process.env.SCREENSHOTS, "run with pnpm screenshots");
  test.setTimeout(120_000);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const viewport of BASCULE_VIEWPORTS) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      for (const section of BASCULE_SECTIONS) {
        await page.goto(section.path);
        await section.ready(page);
        await page.waitForTimeout(300);
        const suffix = scheme === "dark" ? "-dark" : "";
        await page.screenshot({ path: `${SHOTS_DIR}/bascule-${section.slug}-${viewport.name}${suffix}.png`, fullPage: true });
      }
    }
  }
});
