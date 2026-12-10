import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { FIXED_NOW } from "./support/budget.constants";
import { COLLAPSE_LABEL, EXPAND_LABEL, collapseSidebar, expandSidebar, goToPage, isCollapsed, sidebar, sidebarTrigger, waitForSidebarWidth } from "./support/nav";
import { NAV_PAGES, SECTIONS, pagePathRe } from "./support/navigation.pages";

const VIEWPORTS = [
  { name: "1280x800", viewport: { width: 1280, height: 800 } },
  { name: "1024x768", viewport: { width: 1024, height: 768 } },
] as const;

const BADGE_TEXT = /(en retard|à classer|à répartir|à faire)/;
const COLLAPSED_MAX_WIDTH = 60;

const link = (page: Page, name: string) => sidebar(page).getByRole("link", { name, exact: true });
const group = (page: Page, name: string) => sidebar(page).getByRole("button", { name, exact: true });
const rail = (page: Page, label: string) =>
  sidebar(page).getByRole("button", { name: label, exact: true }).and(page.locator('[tabindex="-1"]'));

async function blurActive(page: Page): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

async function navWidth(page: Page): Promise<number> {
  const box = await sidebar(page).boundingBox();
  if (!box) throw new Error("sidebar has no bounding box");
  return box.width;
}

for (const { name, viewport } of VIEWPORTS) {
  test.describe(`sidebar at ${name}`, () => {
    test.use({ viewport });

    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(FIXED_NOW);
      await page.goto("/bienvenue");
      await page.getByRole("button", { name: "Essayer avec des données de démo" }).click();
      await expect(page.getByTestId("keep-total")).toBeVisible();
      await expect(sidebar(page)).toHaveAttribute("data-collapsed", "false");
    });

    test("header shows the name and the local mode, no dock", async ({ page }) => {
      await expect(sidebar(page)).toHaveCount(1);
      await expect(sidebar(page).getByText("finance-raven", { exact: true })).toBeVisible();
      await expect(sidebar(page).getByText("Local", { exact: true })).toBeVisible();
      await expect(sidebar(page).getByRole("button", { name: "Plus", exact: true })).toHaveCount(0);
      await expect(sidebar(page).getByRole("button", { name: "Guide", exact: true })).toBeVisible();
      for (const section of SECTIONS) await expect(group(page, section)).toBeVisible();
    });

    for (const entry of NAV_PAGES) {
      test(`${entry.name} is reachable and current`, async ({ page }) => {
        await goToPage(page, entry.name);
        await expect(page).toHaveURL(pagePathRe(entry.path));
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        if (entry.name === "Bascule") {
          await expect(link(page, "Calendrier")).toHaveAttribute("aria-current", "page");
          await expect(link(page, "Bascule")).toHaveAttribute("data-active-trail", /.*/);
        } else {
          await expect(link(page, entry.name)).toHaveAttribute("aria-current", "page");
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, entry.path).toBeLessThanOrEqual(0);
      });
    }

    test("the group of the current page is disabled and stays open", async ({ page }) => {
      await goToPage(page, "Budget");
      await expect(group(page, "Perso")).toHaveAttribute("aria-disabled", "true");
      await expect(group(page, "Perso")).toHaveAttribute("aria-expanded", "true");
      await group(page, "Perso").click({ force: true });
      await expect(link(page, "Budget")).toBeVisible();
      await expect(group(page, "Pro")).not.toHaveAttribute("aria-disabled", "true");
    });

    test("a closed group hides its list and stays closed after a reload", async ({ page }) => {
      await expect(link(page, "Biens")).toHaveCount(0);
      await expect(link(page, "Patrimoine")).toBeVisible();
      await group(page, "Patrimoine").click();
      await expect(group(page, "Patrimoine")).toHaveAttribute("aria-expanded", "false");
      await expect(link(page, "Patrimoine")).toHaveCount(0);
      await page.reload();
      await expect(sidebar(page)).toBeVisible();
      await expect(group(page, "Patrimoine")).toHaveAttribute("aria-expanded", "false");
      await expect(link(page, "Patrimoine")).toHaveCount(0);
      await group(page, "Patrimoine").click();
      await expect(link(page, "Patrimoine")).toBeVisible();
    });

    test("Bascule children show on a Bascule page and not on the dashboard", async ({ page }) => {
      await expect(link(page, "Simulateur")).toHaveCount(0);
      await page.goto("/bascule/simulateur");
      await expect(page).toHaveURL(/\/bascule\/simulateur/);
      const toggle = sidebar(page).getByRole("button", { name: "Sous-pages de Bascule", exact: true });
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      for (const child of ["Calendrier", "Simulateur", "Activités", "Dossier"]) await expect(link(page, child)).toBeVisible();
      await link(page, "Accueil").click();
      await expect(page).toHaveURL(/\/$/);
      await expect(link(page, "Simulateur")).toHaveCount(0);
    });

    test("badges are siblings of the link and described by their text", async ({ page }) => {
      const described = sidebar(page).locator("a[aria-describedby]");
      await expect.poll(() => described.count()).toBeGreaterThan(0);
      const total = await described.count();
      for (let i = 0; i < total; i++) {
        const target = described.nth(i);
        const linkName = (await target.textContent())?.trim() ?? "";
        expect(linkName).not.toMatch(BADGE_TEXT);
        expect(linkName).not.toMatch(/\d/);
        const id = await target.getAttribute("aria-describedby");
        const text = await page.locator(`[id="${id}"]`).textContent();
        expect(text, `badge of ${linkName}`).toMatch(BADGE_TEXT);
        expect(text).toMatch(/\d/);
      }
    });

    test("the trigger collapses to icons, with tooltips, and the choice survives a reload", async ({ page }) => {
      const expandedWidth = await navWidth(page);
      await sidebarTrigger(page, COLLAPSE_LABEL).click();
      await expect(sidebar(page)).toHaveAttribute("data-collapsed", "true");
      await expect.poll(() => navWidth(page)).toBeLessThan(COLLAPSED_MAX_WIDTH);
      expect(expandedWidth).toBeGreaterThan(200);
      await expect(link(page, "Accueil")).toBeVisible();
      await expect(link(page, "Échéances")).toBeVisible();
      await expect(link(page, "Biens")).toHaveCount(0);
      await link(page, "Échéances").hover();
      await expect(page.getByRole("tooltip")).toHaveText("Échéances");
      await page.reload();
      await expect(sidebar(page)).toHaveAttribute("data-collapsed", "true");
      expect(await isCollapsed(page)).toBe(true);
      await expect(sidebarTrigger(page, EXPAND_LABEL)).toHaveAttribute("aria-expanded", "false");
      await blurActive(page);
      await page.keyboard.press("ControlOrMeta+b");
      await expect(sidebar(page)).toHaveAttribute("data-collapsed", "false");
      await expect.poll(() => navWidth(page)).toBeGreaterThan(200);
      await page.keyboard.press("ControlOrMeta+b");
      await expect(sidebar(page)).toHaveAttribute("data-collapsed", "true");
    });

    test("goToPage reaches a child page from the collapsed sidebar", async ({ page }) => {
      await collapseSidebar(page);
      await goToPage(page, "Biens");
      await expect(page).toHaveURL(/\/patrimoine\/biens/);
      expect(await isCollapsed(page)).toBe(false);
      await collapseSidebar(page);
      await expandSidebar(page);
    });

    test("the rail toggles the sidebar", async ({ page }) => {
      await rail(page, COLLAPSE_LABEL).click({ force: true });
      await waitForSidebarWidth(page, true);
      await rail(page, EXPAND_LABEL).click({ force: true });
      await waitForSidebarWidth(page, false);
    });

    test("the footer links Réglages and Notifications navigate, and Guide exists", async ({ page }) => {
      await link(page, "Réglages").click();
      await expect(page).toHaveURL(/\/reglages$/);
      await expect(link(page, "Réglages")).toHaveAttribute("aria-current", "page");
      await link(page, "Notifications").click();
      await expect(page).toHaveURL(/\/reglages\/notifications$/);
      await expect(link(page, "Notifications")).toHaveAttribute("aria-current", "page");
      await expect(sidebar(page).getByRole("button", { name: "Guide", exact: true })).toBeVisible();
    });

    test("the keyboard reaches the trigger and a link with a visible focus", async ({ page }) => {
      await blurActive(page);
      const trigger = sidebarTrigger(page, COLLAPSE_LABEL);
      let reached = false;
      for (let i = 0; i < 10 && !reached; i++) {
        await page.keyboard.press("Tab");
        reached = await trigger.evaluate((el) => el === document.activeElement);
      }
      expect(reached).toBe(true);
      let onLink = false;
      for (let i = 0; i < 10 && !onLink; i++) {
        await page.keyboard.press("Tab");
        onLink = await page.evaluate(() => document.activeElement?.tagName === "A" && !!document.activeElement.closest("nav"));
      }
      expect(onLink).toBe(true);
      const outline = await page.evaluate(() => {
        const style = getComputedStyle(document.activeElement as Element);
        return { width: style.outlineWidth, style: style.outlineStyle };
      });
      expect(outline.style).not.toBe("none");
      expect(outline.width).not.toBe("0px");
    });
  });
}
