import { expect, test } from "@playwright/test";
import { FIXED_NOW } from "./support/budget.constants";
import {
  checklist,
  checklistStep,
  counter,
  guideCard,
  guideMenu,
  onboardFresh,
  openGuideMenu,
  runTour,
  startTourFromOffer,
  tourDialog,
  tourOffer,
} from "./support/guide";
import { expectChecklistVisible, hideChecklist, reopenFromGuideMenu, reopenFromSettings, skipStep } from "./support/guide.checklist";
import { DESKTOP_ANCHORS, GUIDE_TEXTS, TOUR_STEPS_DESKTOP } from "./support/guide.constants";
import { goToPage, sidebar } from "./support/nav";

test.use({ viewport: { width: 1280, height: 800 } });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW);
  await onboardFresh(page);
  await expect(sidebar(page)).toHaveAttribute("data-collapsed", "false");
});

test("the dashboard offers the tour and the checklist", async ({ page }) => {
  await expect(tourOffer(page)).toBeVisible();
  await expectChecklistVisible(page);
  await expect(checklistStep(page, "subscriptions")).toHaveAttribute("data-state", "todo");
});

test("the tour runs eight steps on desktop, each anchor on a visible expanded sidebar group", async ({ page }) => {
  await startTourFromOffer(page);
  await runTour(page, TOUR_STEPS_DESKTOP, DESKTOP_ANCHORS);
  await expect(tourOffer(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
  await expect(tourOffer(page)).toHaveCount(0);
});

test("the tour expands a collapsed sidebar", async ({ page }) => {
  await page.keyboard.press("ControlOrMeta+b");
  await expect(sidebar(page)).toHaveAttribute("data-collapsed", "true");
  await startTourFromOffer(page);
  await expect(sidebar(page)).toHaveAttribute("data-collapsed", "false");
  await expect(counter(page, 1, TOUR_STEPS_DESKTOP)).toBeVisible();
});

test("ArrowRight moves on and Escape closes the tour, focus returns to the Réglages button", async ({ page }) => {
  await goToPage(page, "Réglages");
  const start = guideCard(page).getByRole("button", { name: GUIDE_TEXTS.startTour, exact: true });
  await start.click();
  await expect(counter(page, 1, TOUR_STEPS_DESKTOP)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(counter(page, 2, TOUR_STEPS_DESKTOP)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(counter(page, 3, TOUR_STEPS_DESKTOP)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tourDialog(page)).toHaveCount(0);
  await expect(start).toBeFocused();
});

test("Tab stays inside the tour dialog", async ({ page }) => {
  await startTourFromOffer(page);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    const inside = await tourDialog(page).evaluate((dialog) => dialog.contains(document.activeElement));
    expect(inside).toBe(true);
  }
});

test("the Guide button of the sidebar opens the menu, the tour and the checklist start from it", async ({ page }) => {
  await openGuideMenu(page);
  await expect(guideMenu(page).getByRole("button", { name: /^Faire le tour/ })).toBeVisible();
  await guideMenu(page).getByRole("button", { name: /^Faire le tour/ }).click();
  await expect(counter(page, 1, TOUR_STEPS_DESKTOP)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tourDialog(page)).toHaveCount(0);
  await hideChecklist(page);
  await reopenFromGuideMenu(page);
});

test("checklist: skip a step, hide the list, reopen it from Réglages", async ({ page }) => {
  await skipStep(page, "budget");
  await expect(checklist(page).getByText("1 sur 5", { exact: true })).toBeVisible();
  await hideChecklist(page);
  await reopenFromSettings(page);
  await expect(checklistStep(page, "budget")).toHaveAttribute("data-state", "skipped");
});
