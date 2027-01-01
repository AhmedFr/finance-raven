import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { FIXED_NOW } from "./support/budget.constants";
import { ENVELOPES } from "./support/caisses.constants";
import { createDefaultCaisses, fillRule, setGoal } from "./support/caisses.setup";

const SHOTS_DIR = process.env.PLAN_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;
const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 1280, height: 900 },
] as const;
const SCREENS = [
  { name: "simulateur", path: "/bascule/simulateur", ready: "status-result-micro" },
  { name: "calendrier", path: "/bascule/calendrier", ready: "exit-summary" },
  { name: "regle", path: "/caisses/regle", ready: null },
  { name: "caisses", path: "/caisses", ready: "envelope-row" },
] as const;
const BEST_SPLIT_ROWS = ["compare-eurl_is", "compare-sasu_is"];
const GOALS = [
  { label: ENVELOPES.precaution, amount: 6000 },
  { label: ENVELOPES.projects, amount: 90000 },
] as const;

type Viewport = (typeof VIEWPORTS)[number];
type Scheme = (typeof SCHEMES)[number];

async function shoot(page: Page, name: string, viewport: Viewport, scheme: Scheme): Promise<void> {
  await page.screenshot({ path: join(SHOTS_DIR ?? "", `${name}-${viewport.width}-${scheme}.png`), fullPage: true });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `${name} ${viewport.width} ${scheme}`).toBeLessThanOrEqual(viewport.width);
}

async function openPlan(page: Page): Promise<void> {
  await page.goto("/plan");
  await expect(page.getByRole("heading", { level: 1, name: "Plan de l'année" })).toBeVisible();
}

async function loadDemo(page: Page): Promise<void> {
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: "Essayer avec des données de démo" }).click();
  await expect(page.getByTestId("keep-total")).toBeVisible();
}

async function startEmpty(page: Page): Promise<void> {
  await loadDemo(page);
  await page.evaluate(() => {
    const key = "finance-raven:v1";
    const persisted = JSON.parse(localStorage.getItem(key) ?? "{}");
    persisted.state.entries = [];
    persisted.state.bascule.projections = [];
    localStorage.setItem(key, JSON.stringify(persisted));
  });
}

for (const viewport of VIEWPORTS) {
  for (const scheme of SCHEMES) {
    test(`Plan: captures at ${viewport.width} px, ${scheme}`, async ({ page }) => {
      test.skip(!SHOTS_DIR, "set PLAN_SHOTS_DIR to write the captures");
      test.setTimeout(240_000);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.clock.setFixedTime(FIXED_NOW);

      await startEmpty(page);
      await openPlan(page);
      await expect(page.getByTestId("plan-empty")).toBeVisible();
      await shoot(page, "plan-vide", viewport, scheme);

      await page.evaluate(() => localStorage.clear());
      await loadDemo(page);
      await openPlan(page);
      await expect(page.getByTestId("plan-month-1")).toBeVisible();
      await shoot(page, "plan-sans-caisses", viewport, scheme);

      await createDefaultCaisses(page);
      for (const goal of GOALS) await setGoal(page, goal.label, goal.amount);
      await fillRule(page);
      await openPlan(page);
      await expect(page.getByTestId("plan-goal").first()).toBeVisible();
      await shoot(page, "plan-caisses", viewport, scheme);
      await page.getByRole("combobox", { name: "Année" }).selectOption("2027");
      await expect(page.getByTestId("plan-month-1")).toBeVisible();
      await shoot(page, "plan-caisses-annee-suivante", viewport, scheme);

      for (const screen of SCREENS) {
        await page.goto(screen.path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (screen.ready) await expect(page.getByTestId(screen.ready).first()).toBeVisible();
        if (screen.name === "simulateur") {
          for (const id of BEST_SPLIT_ROWS) await expect(page.getByTestId(id)).toContainText("€", { timeout: 60_000 });
        }
        await shoot(page, screen.name, viewport, scheme);
      }
    });
  }
}
