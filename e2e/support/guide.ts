import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { GUIDE_TEXTS, ONBOARDING_PROFILE, SUBSCRIPTION_FORM } from "./guide.constants";
import type { TourAnchorCheck } from "./guide.constants";
import { goToPage, mainNav, openSheet, sheet } from "./nav";

export const tourDialog = (page: Page): Locator => page.getByRole("dialog").and(page.getByTestId("tour-dialog"));

export const tourOffer = (page: Page): Locator => page.getByTestId("tour-offer");

export const checklist = (page: Page): Locator => page.getByTestId("start-checklist");

export const checklistStep = (page: Page, id: string): Locator => page.getByTestId(`checklist-step-${id}`);

export const guideCard = (page: Page): Locator => page.getByRole("region", { name: GUIDE_TEXTS.guideCard, exact: true });

export const guideMenu = (page: Page): Locator => page.getByRole("dialog", { name: GUIDE_TEXTS.guideButton, exact: true });

export const pageIntro = (page: Page): Locator => page.getByTestId("page-intro");

export async function onboardFresh(page: Page): Promise<void> {
  await page.goto("/bienvenue");
  await page.getByRole("radio", { name: ONBOARDING_PROFILE.activity }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Date de création").fill(`${new Date().getFullYear()}-01-15`);
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByRole("button", { name: "Ajouter une source" }).click();
  await page.getByLabel("Nom de la source 1").fill(ONBOARDING_PROFILE.source);
  await page.getByRole("button", { name: "Terminer" }).click();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
}

export async function dismissOffer(page: Page): Promise<void> {
  await tourOffer(page).getByRole("button", { name: GUIDE_TEXTS.later, exact: true }).click();
  await expect(tourOffer(page)).toHaveCount(0);
}

export async function startTourFromOffer(page: Page): Promise<void> {
  await tourOffer(page).getByRole("button", { name: GUIDE_TEXTS.startTour, exact: true }).click();
  await expect(tourDialog(page)).toBeVisible();
}

export const counter = (page: Page, index: number, total: number): Locator =>
  tourDialog(page).getByText(`Étape ${index} sur ${total}`, { exact: true });

export async function nextStep(page: Page): Promise<void> {
  await tourDialog(page).getByRole("button", { name: GUIDE_TEXTS.next, exact: true }).click();
}

export async function goToTourStep(page: Page, from: number, to: number, total: number): Promise<void> {
  await expect(counter(page, from, total)).toBeVisible();
  for (let i = from; i < to; i++) {
    await nextStep(page);
    await expect(counter(page, i + 1, total)).toBeVisible();
  }
}

export async function expectAnchor(page: Page, anchor: TourAnchorCheck): Promise<void> {
  const target = page.locator(anchor.selector).first();
  await expect(target).toBeVisible();
  await expect(target).toBeInViewport();
  if (anchor.sheet) await expect(sheet(page)).toBeVisible();
  if (anchor.group) {
    const button = target.getByRole("button", { name: anchor.group, exact: true });
    await expect(button).toHaveAttribute("aria-expanded", "true");
  }
}

export async function runTour(page: Page, expectedSteps: number, anchors: TourAnchorCheck[] = []): Promise<void> {
  const dialog = tourDialog(page);
  await expect(dialog).toBeVisible();
  for (let step = 1; step <= expectedSteps; step++) {
    await expect(counter(page, step, expectedSteps)).toBeVisible();
    const anchor = anchors.find((a) => a.step === step);
    if (anchor) await expectAnchor(page, anchor);
    const last = step === expectedSteps;
    await expect(dialog.getByRole("button", { name: last ? GUIDE_TEXTS.finish : GUIDE_TEXTS.next, exact: true })).toBeVisible();
    await dialog.getByRole("button", { name: last ? GUIDE_TEXTS.finish : GUIDE_TEXTS.next, exact: true }).click();
  }
  await expect(dialog).toBeHidden();
}

export async function openGuideMenu(page: Page): Promise<void> {
  const nav = mainNav(page);
  const isSidebar = (await nav.getAttribute("data-collapsed")) !== null;
  if (!isSidebar) await openSheet(page);
  await (isSidebar ? nav : sheet(page)).getByRole("button", { name: GUIDE_TEXTS.guideButton, exact: true }).click();
  await expect(guideMenu(page)).toBeVisible();
}

export async function addSubscription(page: Page): Promise<void> {
  await goToPage(page, "Dépenses");
  await expect(page.getByRole("heading", { name: "Dépenses", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Ajouter un abonnement" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nom de l'abonnement").fill(SUBSCRIPTION_FORM.label);
  await dialog.getByLabel("Usage").selectOption({ label: "Pro" });
  await dialog.getByLabel("Montant").fill(SUBSCRIPTION_FORM.amount);
  await dialog.getByLabel("Période").selectOption({ label: "Par mois" });
  await dialog.getByLabel("Date de début").fill(SUBSCRIPTION_FORM.start);
  await dialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("subscription-row").filter({ hasText: SUBSCRIPTION_FORM.label })).toHaveCount(1);
}

export async function progressText(page: Page): Promise<string> {
  return (await checklist(page).getByText(/^\d+ sur \d+$/).innerText()).trim();
}
