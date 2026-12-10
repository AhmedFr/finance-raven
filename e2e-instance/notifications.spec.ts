import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { INSTANCE_URL, OWNER_EMAIL } from "./constants";
import { FIXTURE_ACCOUNT, FIXTURE_INSTANT, FIXTURE_TITLES, MAIL_BATCH_SUBJECT, NOTIFICATIONS_API, NOTIFICATIONS_TEXTS as T } from "./notifications.constants";
import { newInstanceContext } from "./helpers/contexts";
import { installFakePushSubscription } from "./helpers/fakePushSubscription";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { clearMailbox, listMessages, readMessage } from "./helpers/mailpit";
import { generatePushKeys } from "./helpers/pushKeys";
import { attachServiceWorkerPush, recordServiceWorkerMessages } from "./helpers/serviceWorkerPush";
import { clearPushSink, clearSentNotifications, decryptRecords, readSink, runNotificationsAt, sinkEndpoint } from "./helpers/testHooks";
import { FILES } from "../e2e/support/releves.constants";
import { fixturePath } from "../e2e/support/releves.fixtures";

test.describe.configure({ timeout: 240_000 });

async function switchOn(page: Page, label: string): Promise<void> {
  const toggle = page.getByRole("switch", { name: label, exact: true });
  if (!(await toggle.isChecked())) await toggle.click();
  await expect(toggle).toBeChecked();
}

async function readChannels(page: Page): Promise<{ push: boolean; email: boolean }> {
  const settings = (await (await page.request.get(NOTIFICATIONS_API.settings)).json()) as { prefs: { channels: { push: boolean; email: boolean } } };
  return settings.prefs.channels;
}

async function captureCard(page: Page): Promise<void> {
  const dir = process.env.NOTIF_SHOTS_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.setViewportSize({ width: 360, height: 900 });
  const card = page.getByRole("region", { name: T.card, exact: true });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: join(dir, `notifications-reglages-360-${scheme}.png`) });
  }
}

test("Notifications on an instance: subscribe, test send, scheduled run, push in the service worker, Mailpit", async ({ browser }) => {
  const context = await newInstanceContext(browser);
  await context.grantPermissions(["notifications"], { origin: INSTANCE_URL });
  const page = await context.newPage();
  const sinkId = `e2e-${randomUUID()}`;
  const keys = generatePushKeys();
  await installFakePushSubscription(page, { endpoint: sinkEndpoint(sinkId), p256dh: keys.p256dh, auth: keys.auth });
  await recordServiceWorkerMessages(page);

  await ensureSession(page);
  await importBackupFile(page, fixturePath(FILES.baseBackup));
  const account = await page.request.put(NOTIFICATIONS_API.accounts(FIXTURE_ACCOUNT.id), { data: FIXTURE_ACCOUNT });
  expect(account.ok()).toBe(true);
  await clearMailbox();
  await clearPushSink(page.request);
  await clearSentNotifications(page.request);

  await page.goto("/reglages/notifications");
  await waitForReady(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const worker = await attachServiceWorkerPush(context, page);

  const card = page.getByRole("region", { name: T.card, exact: true });
  await expect(card.getByRole("switch", { name: T.push })).toBeVisible();
  await switchOn(page, T.push);
  await expect.poll(async () => (await readChannels(page)).push).toBe(true);
  await switchOn(page, T.email);
  const save = card.getByRole("button", { name: T.save });
  if (await save.isEnabled()) await save.click();
  await expect.poll(async () => readChannels(page)).toEqual({ push: true, email: true });
  await expect
    .poll(async () => ((await (await page.request.get(NOTIFICATIONS_API.subscriptions)).json()) as { subscriptions: unknown[] }).subscriptions.length)
    .toBeGreaterThan(0);
  await captureCard(page);

  await card.getByRole("button", { name: T.sendTest }).click();
  const results = card.getByTestId("test-result");
  await expect(results).toHaveCount(2);
  await expect(results.filter({ hasText: "Push : envoyé" })).toHaveCount(1);
  await expect(results.filter({ hasText: "E-mail : envoyé" })).toHaveCount(1);

  await expect.poll(async () => (await readSink(page.request, sinkId)).length).toBe(1);
  const [testPush] = decryptRecords(await readSink(page.request, sinkId), keys);
  expect(testPush.title).toBe(T.testTitle);
  expect(testPush.kind).toBe("test");

  await worker.deliver(testPush.plaintext);
  await expect.poll(async () => (await worker.messages()).length).toBe(1);
  const [message] = await worker.messages();
  expect(message.type).toBe("finance-raven:push");
  expect(message.payload.title).toBe(T.testTitle);
  const shown = await worker.shownNotifications();
  if (shown.length > 0) expect(shown.map((n) => n.title)).toContain(T.testTitle);

  await expect.poll(async () => (await listMessages()).filter((m) => m.Subject === T.testTitle).length).toBe(1);
  const testMail = (await listMessages()).find((m) => m.Subject === T.testTitle);
  expect(testMail?.To.map((to) => to.Address)).toContain(OWNER_EMAIL);

  const run = await runNotificationsAt(page.request, FIXTURE_INSTANT);
  expect(run.skipped).toBe("none");
  const deadline = run.sent.find((item) => item.kind === "deadline" && FIXTURE_TITLES.deadline.test(item.title));
  const statement = run.sent.find((item) => item.kind === "statement_missing" && FIXTURE_TITLES.statement.test(item.title));
  expect(deadline).toBeDefined();
  expect(statement).toBeDefined();

  await expect.poll(async () => (await readSink(page.request, sinkId)).length).toBe(1 + run.sent.length);
  const scheduled = decryptRecords(await readSink(page.request, sinkId), keys);
  const pushed = scheduled.map((p) => p.title);
  expect(pushed).toContain(deadline?.title);
  expect(pushed).toContain(statement?.title);
  for (const title of [deadline?.title, statement?.title]) {
    const record = scheduled.find((p) => p.title === title);
    await worker.deliver(record?.plaintext ?? "");
  }
  await expect.poll(async () => (await worker.messages()).map((m) => m.payload.title)).toEqual(expect.arrayContaining([deadline?.title, statement?.title]));

  await expect.poll(async () => (await listMessages()).filter((m) => MAIL_BATCH_SUBJECT.test(m.Subject)).length).toBe(1);
  const batch = (await listMessages()).find((m) => MAIL_BATCH_SUBJECT.test(m.Subject));
  const body = await readMessage(batch?.ID ?? "");
  expect(body.Text).toContain(deadline?.title);
  expect(body.Text).toContain(statement?.title);

  const mailCount = (await listMessages()).length;
  const sinkCount = (await readSink(page.request, sinkId)).length;
  const again = await runNotificationsAt(page.request, FIXTURE_INSTANT);
  expect(again.sent).toEqual([]);
  expect((await readSink(page.request, sinkId)).length).toBe(sinkCount);
  expect((await listMessages()).length).toBe(mailCount);

  await context.close();
});
