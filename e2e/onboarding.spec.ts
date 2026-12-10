import { expect, test } from "@playwright/test";
import { FIXED_NOW } from "./support/budget.constants";
import {
  addSubscription,
  checklist,
  checklistStep,
  counter,
  dismissOffer,
  goToTourStep,
  guideCard,
  guideMenu,
  nextStep,
  onboardFresh,
  openGuideMenu,
  pageIntro,
  progressText,
  runTour,
  startTourFromOffer,
  tourDialog,
  tourOffer,
} from "./support/guide";
import { expectChecklistVisible, hideChecklist, reopenFromGuideMenu, reopenFromSettings, skipStep } from "./support/guide.checklist";
import { GUIDE_TEXTS, LOCAL_CHECKLIST_TOTAL, MOBILE_ANCHORS, TOUR_STEPS_MOBILE } from "./support/guide.constants";
import { goToPage } from "./support/nav";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW);
  await onboardFresh(page);
});

test("the dashboard offers the tour and the checklist with every step to do", async ({ page }) => {
  await expect(tourOffer(page)).toBeVisible();
  await expect(tourOffer(page).getByRole("button", { name: GUIDE_TEXTS.startTour, exact: true })).toBeVisible();
  await expect(tourOffer(page).getByRole("button", { name: GUIDE_TEXTS.later, exact: true })).toBeVisible();
  await expectChecklistVisible(page);
  for (const id of ["start", "accounts", "caisses", "budget", "subscriptions"]) {
    await expect(checklistStep(page, id)).toHaveAttribute("data-state", "todo");
  }
  await expect(checklistStep(page, "notifications")).toHaveCount(0);
  await expect(page.getByTestId("page-intro")).toBeVisible();
});

test("Plus tard on the tour offer removes it and keeps the checklist", async ({ page }) => {
  await dismissOffer(page);
  await expectChecklistVisible(page);
  await page.reload();
  await expect(tourOffer(page)).toHaveCount(0);
});

test("the tour runs from the first to the ninth step on mobile and the offer stays gone", async ({ page }) => {
  await startTourFromOffer(page);
  await expect(tourOffer(page)).toHaveCount(0);
  await runTour(page, TOUR_STEPS_MOBILE, MOBILE_ANCHORS);
  await expect(tourDialog(page)).toHaveCount(0);
  await expect(tourOffer(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
  await expect(tourOffer(page)).toHaveCount(0);
});

test("ArrowRight and ArrowLeft move between steps", async ({ page }) => {
  await startTourFromOffer(page);
  await expect(counter(page, 1, TOUR_STEPS_MOBILE)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(counter(page, 2, TOUR_STEPS_MOBILE)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(counter(page, 1, TOUR_STEPS_MOBILE)).toBeVisible();
  await expect(tourDialog(page).getByRole("button", { name: GUIDE_TEXTS.previous, exact: true })).toHaveCount(0);
});

test("Précédent goes back and the close button stops the tour", async ({ page }) => {
  await startTourFromOffer(page);
  await nextStep(page);
  await tourDialog(page).getByRole("button", { name: GUIDE_TEXTS.previous, exact: true }).click();
  await expect(counter(page, 1, TOUR_STEPS_MOBILE)).toBeVisible();
  await tourDialog(page).getByRole("button", { name: GUIDE_TEXTS.closeTour, exact: true }).click();
  await expect(tourDialog(page)).toHaveCount(0);
});

test("Escape closes the tour midway and focus returns to the button that started it", async ({ page }) => {
  await goToPage(page, "Réglages");
  const start = guideCard(page).getByRole("button", { name: GUIDE_TEXTS.startTour, exact: true });
  await start.click();
  await goToTourStep(page, 1, 3, TOUR_STEPS_MOBILE);
  await expect(tourDialog(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(tourDialog(page)).toHaveCount(0);
  await expect(start).toBeFocused();
});

test("the tour restarts from the Guide menu after it was done", async ({ page }) => {
  await startTourFromOffer(page);
  await page.keyboard.press("Escape");
  await expect(tourDialog(page)).toHaveCount(0);
  await openGuideMenu(page);
  await guideMenu(page).getByRole("button", { name: /^Faire le tour/ }).click();
  await expect(counter(page, 1, TOUR_STEPS_MOBILE)).toBeVisible();
});

test("Passer marks a step skipped and Reprendre brings it back", async ({ page }) => {
  await dismissOffer(page);
  await expect(page.getByText(`0 sur ${LOCAL_CHECKLIST_TOTAL}`, { exact: true })).toBeVisible();
  await skipStep(page, "accounts");
  await expect(page.getByText(`1 sur ${LOCAL_CHECKLIST_TOTAL}`, { exact: true })).toBeVisible();
  await page.reload();
  await expect(checklistStep(page, "accounts")).toHaveAttribute("data-state", "skipped");
  await checklistStep(page, "accounts").getByRole("button", { name: GUIDE_TEXTS.resume, exact: true }).click();
  await expect(checklistStep(page, "accounts")).toHaveAttribute("data-state", "todo");
});

test("adding a subscription completes its step and updates the progress", async ({ page }) => {
  await dismissOffer(page);
  await skipStep(page, "accounts");
  expect(await progressText(page)).toBe(`1 sur ${LOCAL_CHECKLIST_TOTAL}`);
  await addSubscription(page);
  await goToPage(page, "Accueil");
  await expectChecklistVisible(page);
  await expect(checklistStep(page, "subscriptions")).toHaveAttribute("data-state", "done");
  await expect(checklistStep(page, "accounts")).toHaveAttribute("data-state", "skipped");
  await expect(page.getByText(`2 sur ${LOCAL_CHECKLIST_TOTAL}`, { exact: true })).toBeVisible();
});

test("Masquer hides the checklist for good and two entries bring it back", async ({ page }) => {
  await dismissOffer(page);
  await hideChecklist(page);
  await page.reload();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
  await expect(checklist(page)).toHaveCount(0);
  await reopenFromGuideMenu(page);
  await hideChecklist(page);
  await reopenFromSettings(page);
});

test("the Guide card in Réglages offers the tour and keeps the explanations button off while none is hidden", async ({ page }) => {
  await goToPage(page, "Réglages");
  await expect(guideCard(page)).toBeVisible();
  await expect(guideCard(page).getByRole("button", { name: GUIDE_TEXTS.startTour, exact: true })).toBeVisible();
  await expect(guideCard(page).getByRole("button", { name: GUIDE_TEXTS.showIntros, exact: true })).toBeDisabled();
});

test("a page intro is dismissed, stays hidden after a reload and comes back from Réglages", async ({ page }) => {
  await page.goto("/encaissements");
  await expect(pageIntro(page)).toBeVisible();
  await pageIntro(page).getByRole("button", { name: GUIDE_TEXTS.hideIntro, exact: true }).click();
  await expect(pageIntro(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(pageIntro(page)).toHaveCount(0);
  await page.goto("/depenses");
  await expect(pageIntro(page)).toBeVisible();
  await page.goto("/reglages");
  const restore = guideCard(page).getByRole("button", { name: GUIDE_TEXTS.showIntros, exact: true });
  await expect(restore).toBeEnabled();
  await restore.click();
  await expect(restore).toBeDisabled();
  await page.goto("/encaissements");
  await expect(pageIntro(page)).toBeVisible();
});
