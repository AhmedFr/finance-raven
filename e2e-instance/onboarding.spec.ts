import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { newDesktopInstanceContext, newInstanceContext } from "./helpers/contexts";
import { ensureOnboarded, waitForReady } from "./helpers/instanceSession";
import { addSubscription, checklistStep, guideMenu, openGuideMenu, progressText, runTour } from "../e2e/support/guide";
import { reopenFromGuideMenu, skipStep } from "../e2e/support/guide.checklist";
import { DESKTOP_ANCHORS, GUIDE_TEXTS, MOBILE_ANCHORS, TOUR_STEPS_DESKTOP, TOUR_STEPS_MOBILE } from "../e2e/support/guide.constants";
import { goToPage } from "./helpers/nav";

test.describe.configure({ timeout: 180_000 });

const SKIPPABLE = ["accounts", "caisses", "budget", "notifications"] as const;

async function startTourFromMenu(page: Page): Promise<void> {
  await openGuideMenu(page);
  await guideMenu(page).getByRole("button", { name: /^Faire le tour/ }).click();
}

async function skipOneTodoStep(page: Page): Promise<string> {
  for (const id of SKIPPABLE) {
    if ((await checklistStep(page, id).getAttribute("data-state")) === "todo") {
      await skipStep(page, id);
      return id;
    }
  }
  const id = SKIPPABLE[0];
  await checklistStep(page, id).getByRole("button", { name: GUIDE_TEXTS.resume, exact: true }).click();
  await expect(checklistStep(page, id)).toHaveAttribute("data-state", "todo");
  await skipStep(page, id);
  return id;
}

async function serverStateText(page: Page): Promise<string> {
  const response = await page.request.get("/api/state");
  expect(response.ok()).toBe(true);
  return response.text();
}

test("the tour runs from start to end on an instance at 1280x800", async ({ browser }) => {
  const context = await newDesktopInstanceContext(browser);
  const page = await context.newPage();
  await ensureOnboarded(page);
  await startTourFromMenu(page);
  await runTour(page, TOUR_STEPS_DESKTOP, DESKTOP_ANCHORS);
  await context.close();
});

test("the tour runs from start to end on an instance at 390x844", async ({ browser }) => {
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  await ensureOnboarded(page);
  await startTourFromMenu(page);
  await runTour(page, TOUR_STEPS_MOBILE, MOBILE_ANCHORS);
  await context.close();
});

test("the checklist lists notifications and two completed steps survive a reload through the server", async ({ browser }) => {
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  await ensureOnboarded(page);
  await reopenFromGuideMenu(page);
  await expect(checklistStep(page, "notifications")).toBeVisible();

  const skipped = await skipOneTodoStep(page);
  if ((await checklistStep(page, "subscriptions").getAttribute("data-state")) !== "done") {
    await addSubscription(page);
    await goToPage(page, "Accueil");
    await reopenFromGuideMenu(page);
  }
  await expect(checklistStep(page, "subscriptions")).toHaveAttribute("data-state", "done");
  const before = Number((await progressText(page)).split(" ")[0]);
  expect(before).toBeGreaterThanOrEqual(2);

  await expect
    .poll(async () => new RegExp(`"skippedSteps":\\[[^\\]]*"${skipped}"`).test(await serverStateText(page)), { timeout: 15_000 })
    .toBe(true);

  await page.reload();
  await waitForReady(page);
  await reopenFromGuideMenu(page);
  await expect(checklistStep(page, skipped)).toHaveAttribute("data-state", "skipped");
  await expect(checklistStep(page, "subscriptions")).toHaveAttribute("data-state", "done");
  expect(Number((await progressText(page)).split(" ")[0])).toBe(before);
  await context.close();
});
