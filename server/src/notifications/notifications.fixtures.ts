import { createECDH, randomBytes } from "node:crypto";
import { generateVAPIDKeys } from "web-push";
import type { AppDeps } from "../app.types";
import { loginAs } from "../../test/loginAs";
import { accounts } from "../db/schema";
import { initialState } from "../shared";
import type { EmailMessage, NotificationPrefs } from "../shared";
import { DEFAULT_NOTIFICATION_PREFS } from "../shared";
import { writeState } from "../state/stateRepository";
import { createMailSender } from "./mailSender";
import type { NotificationServices, PushTarget } from "./notifications.types";
import { createPushSender } from "./pushSender";
import { writePrefs } from "./settingsRepository";
import { upsertSubscription } from "./subscriptionsRepository";

export const NOON = new Date("2026-12-15T10:00:00Z");
export const NIGHT = new Date("2026-12-15T22:30:00Z");
export const DEVICE_ENDPOINT = "http://127.0.0.1:8080/__test/push-sink/device-1";

export interface FetchCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: Uint8Array;
}

export interface Recorder {
  calls: FetchCall[];
  fetchImpl: typeof fetch;
}

export function recordingFetch(status: (call: FetchCall) => number = () => 201): Recorder {
  const calls: FetchCall[] = [];
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const call: FetchCall = {
      url: String(input),
      method: init?.method ?? "GET",
      headers: { ...(init?.headers as Record<string, string>) },
      body: init?.body as Uint8Array,
    };
    calls.push(call);
    return new Response(null, { status: status(call) });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

export interface MailRecorder {
  sent: { to: string; subject: string; text: string; html: string }[];
  sendMail: (message: { to: string; subject: string; text: string; html: string }) => Promise<unknown>;
}

export function recordingMail(): MailRecorder {
  const sent: MailRecorder["sent"] = [];
  return {
    sent,
    sendMail: async (message) => {
      sent.push({ to: message.to, subject: message.subject, text: message.text, html: message.html });
      return {};
    },
  };
}

export function deviceKeys(): { p256dh: string; auth: string } {
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  return { p256dh: ecdh.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
}

export function vapidConfig() {
  const keys = generateVAPIDKeys();
  return { publicKey: keys.publicKey, privateKey: keys.privateKey, subject: "mailto:test@example.test" };
}

export function target(endpoint = DEVICE_ENDPOINT): PushTarget {
  return { endpoint, ...deviceKeys() };
}

export interface World {
  services: NotificationServices;
  fetcher: Recorder;
  mail: MailRecorder;
  cookie: string;
  ownerEmail: string;
}

export function buildServices(): { services: NotificationServices; fetcher: Recorder; mail: MailRecorder } {
  const fetcher = recordingFetch();
  const mail = recordingMail();
  const services = {
    push: createPushSender(vapidConfig(), fetcher.fetchImpl),
    mail: createMailSender(null, mail as never),
  };
  return { services, fetcher, mail };
}

export async function seedWorld(deps: AppDeps, prefs: Partial<NotificationPrefs> = {}): Promise<World> {
  const { cookie, user } = await loginAs(deps);
  const base = initialState("2026-12-15");
  await writeState(deps.db, 0, { ...base, onboarded: true }, NOON);
  await deps.db.insert(accounts).values({
    id: "acc-1",
    bank: "Wise",
    label: "Pro",
    currency: "EUR",
    scope: "pro",
    kind: "courant",
    openingDate: null,
    openingAmount: null,
  });
  await writePrefs(deps.db, { ...DEFAULT_NOTIFICATION_PREFS, channels: { push: true, email: true }, ...prefs }, NOON);
  const keys = deviceKeys();
  await upsertSubscription(deps.db, { endpoint: DEVICE_ENDPOINT, ...keys, label: "Test" }, "sub-1");
  return { ...buildServices(), cookie, ownerEmail: user.email };
}

export type { EmailMessage };
