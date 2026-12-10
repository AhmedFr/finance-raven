import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { OWNER_EMAIL, OWNER_PASSWORD, SETUP_TOKEN, TEXTS } from "../constants";

export async function waitForReady(page: Page): Promise<void> {
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator("h1").first()).toBeVisible();
}

export async function setupRequired(page: Page): Promise<boolean> {
  const response = await page.request.get("/api/instance");
  const info = (await response.json()) as { setupRequired: boolean };
  return info.setupRequired;
}

export async function createOwner(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: TEXTS.setupTitle, level: 1 })).toBeVisible();
  await page.getByLabel(TEXTS.emailField).fill(OWNER_EMAIL);
  await page.getByLabel(TEXTS.passwordField, { exact: true }).fill(OWNER_PASSWORD);
  await page.getByLabel(TEXTS.confirmField).fill(OWNER_PASSWORD);
  if (SETUP_TOKEN) await page.getByLabel(TEXTS.tokenField).fill(SETUP_TOKEN);
  await page.getByRole("button", { name: TEXTS.setupSubmit }).click();
  await expect(page.getByRole("heading", { name: TEXTS.passkeyOfferTitle, level: 1 })).toBeVisible();
  await page.getByRole("button", { name: TEXTS.passkeyLater }).click();
  await expect(page.getByRole("heading", { name: TEXTS.passkeyOfferTitle })).toBeHidden();
  await waitForReady(page);
}

export async function fillLogin(page: Page, password: string): Promise<void> {
  await expect(page.getByRole("heading", { name: TEXTS.loginTitle, level: 1 })).toBeVisible();
  await page.getByLabel(TEXTS.emailField).fill(OWNER_EMAIL);
  await page.getByLabel(TEXTS.passwordField, { exact: true }).fill(password);
  await page.getByRole("button", { name: TEXTS.loginSubmit, exact: true }).click();
}

export async function loginWithPassword(page: Page): Promise<void> {
  await fillLogin(page, OWNER_PASSWORD);
  await expect(page.getByRole("heading", { name: TEXTS.loginTitle })).toBeHidden();
  await waitForReady(page);
}

export async function ensureSession(page: Page): Promise<void> {
  await page.goto("/");
  if (await setupRequired(page)) {
    await createOwner(page);
    return;
  }
  const loginTitle = page.getByRole("heading", { name: TEXTS.loginTitle, level: 1 });
  await waitForReady(page);
  if (await loginTitle.isVisible()) await loginWithPassword(page);
}

export async function logout(page: Page): Promise<void> {
  await page.goto("/reglages");
  await waitForReady(page);
  await page.getByRole("button", { name: TEXTS.logout }).click();
  await expect(page.getByRole("heading", { name: TEXTS.loginTitle, level: 1 })).toBeVisible();
}

export async function ensureOnboarded(page: Page): Promise<void> {
  await ensureSession(page);
  await page.goto("/");
  await waitForReady(page);
  if (!/\/decouvrir/.test(page.url())) return;
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: TEXTS.demoButton }).click();
  await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();
  await expect
    .poll(async () => ((await (await page.request.get("/api/state")).json()) as { data: { onboarded?: boolean } | null }).data?.onboarded ?? false, { timeout: 15_000 })
    .toBe(true);
}
