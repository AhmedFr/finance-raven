import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FIXED_NOW } from "./support/budget.constants";
import { checklist, counter, dismissOffer, goToTourStep, guideMenu, onboardFresh, openGuideMenu, pageIntro, startTourFromOffer, tourDialog } from "./support/guide";
import { GUIDE_TEXTS, TOUR_STEPS_DESKTOP, TOUR_STEPS_MOBILE } from "./support/guide.constants";

const SHOTS_DIR = process.env.ONBOARDING_SHOTS_DIR;
const PHONE = { width: 390, height: 844 } as const;
const SMALL = { width: 360, height: 780 } as const;
const DESKTOP = { width: 1280, height: 800 } as const;

type Scheme = "light" | "dark";
type Size = { width: number; height: number };

async function prepare(page: Page, size: Size, scheme: Scheme): Promise<void> {
  test.skip(!SHOTS_DIR, "set ONBOARDING_SHOTS_DIR to write the captures");
  mkdirSync(SHOTS_DIR ?? "", { recursive: true });
  await page.setViewportSize(size);
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
  await page.clock.setFixedTime(FIXED_NOW);
  await onboardFresh(page);
  await expect(checklist(page)).toBeVisible();
}

async function shoot(page: Page, name: string, size: Size): Promise<void> {
  await page.mouse.move(size.width - 1, 1);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: join(SHOTS_DIR ?? "", `${name}.png`) });
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth, name).toBeLessThanOrEqual(size.width);
}

test("Onboarding captures at 390 px, light", async ({ page }) => {
  await prepare(page, PHONE, "light");
  await shoot(page, "checklist-390-light", PHONE);
  await startTourFromOffer(page);
  await goToTourStep(page, 1, 2, TOUR_STEPS_MOBILE);
  await shoot(page, "tour-390-light-step2", PHONE);
  await goToTourStep(page, 2, 7, TOUR_STEPS_MOBILE);
  await shoot(page, "tour-390-light-sheet", PHONE);
});

test("Onboarding captures at 360 px, light", async ({ page }) => {
  await prepare(page, SMALL, "light");
  await shoot(page, "checklist-360-light", SMALL);
  await dismissOffer(page);
  await page.goto("/encaissements");
  await expect(pageIntro(page)).toBeVisible();
  await shoot(page, "intro-360-light", SMALL);
});

test("Onboarding captures at 360 px, dark", async ({ page }) => {
  await prepare(page, SMALL, "dark");
  await shoot(page, "checklist-360-dark", SMALL);
  await startTourFromOffer(page);
  await goToTourStep(page, 1, 3, TOUR_STEPS_MOBILE);
  await shoot(page, "tour-360-dark-step3", SMALL);
});

test("Onboarding captures at 1280 px, light", async ({ page }) => {
  await prepare(page, DESKTOP, "light");
  await shoot(page, "dashboard-1280-light", DESKTOP);
  await startTourFromOffer(page);
  await goToTourStep(page, 1, 3, TOUR_STEPS_DESKTOP);
  await shoot(page, "tour-1280-light-step3", DESKTOP);
  await page.keyboard.press("Escape");
  await expect(tourDialog(page)).toHaveCount(0);
  await openGuideMenu(page);
  await expect(guideMenu(page)).toBeVisible();
  await shoot(page, "guide-menu-1280-light", DESKTOP);
  await page.keyboard.press("Escape");
  await expect(guideMenu(page)).toHaveCount(0);
  await page.goto("/reglages");
  await expect(page.getByRole("button", { name: GUIDE_TEXTS.showChecklist, exact: true })).toBeVisible();
  await shoot(page, "reglages-guide-1280-light", DESKTOP);
});

test("Onboarding captures at 1280 px, dark", async ({ page }) => {
  await prepare(page, DESKTOP, "dark");
  await startTourFromOffer(page);
  await goToTourStep(page, 1, 3, TOUR_STEPS_DESKTOP);
  await expect(counter(page, 3, TOUR_STEPS_DESKTOP)).toBeVisible();
  await shoot(page, "tour-1280-dark-step3", DESKTOP);
});
