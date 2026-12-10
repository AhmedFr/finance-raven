import { expect, test } from "@playwright/test";
import { PASSKEY_COUNT, TEXTS, WRONG_PASSWORD } from "./constants";
import { newInstanceContext } from "./helpers/contexts";
import { ensureOnboarded, fillLogin, loginWithPassword, logout, waitForReady } from "./helpers/instanceSession";
import { addVirtualAuthenticator } from "./helpers/virtualAuthenticator";

test("a wrong password shows the error, the right one signs in", async ({ browser }) => {
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  await ensureOnboarded(page);
  await logout(page);

  await fillLogin(page, WRONG_PASSWORD);
  await expect(page.getByRole("alert")).toHaveText(TEXTS.loginWrong);

  await loginWithPassword(page);
  await context.close();
});

test("a passkey added in Réglages signs in after a logout", async ({ browser }) => {
  const context = await newInstanceContext(browser);
  const page = await context.newPage();
  const removeAuthenticator = await addVirtualAuthenticator(page);
  await ensureOnboarded(page);

  await page.goto("/reglages");
  await waitForReady(page);
  await expect(page.getByText(TEXTS.settingsEyebrow)).toBeVisible();
  const countPasskeys = async () =>
    ((await (await page.request.get("/api/auth/passkeys")).json()) as { passkeys: unknown[] }).passkeys.length;
  const before = await countPasskeys();
  await page.getByRole("button", { name: TEXTS.addPasskey }).click();
  await expect.poll(countPasskeys, { timeout: 15_000 }).toBe(before + 1);
  await expect(page.getByText(PASSKEY_COUNT)).toBeVisible();
  await expect(page.getByText("Aucune passkey")).toBeHidden();

  await logout(page);
  await page.reload();
  await waitForReady(page);
  await page.getByRole("button", { name: TEXTS.loginPasskey }).click();
  await expect(page.getByRole("heading", { name: TEXTS.loginTitle })).toBeHidden();
  await waitForReady(page);
  await expect(page.getByRole("navigation", { name: "Navigation principale" })).toBeVisible();

  await removeAuthenticator();
  await context.close();
});
