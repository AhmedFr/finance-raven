import { expect } from "@playwright/test";
import type { APIRequestContext } from "@playwright/test";
import { TEST_HOOK_PATHS, pushSinkListSchema, testRunResponseSchema, type PushSinkRecord, type TestRunResponse } from "../../src/instance/api/notificationsContract";
import { INSTANCE_URL } from "../constants";
import { decryptPush } from "./decryptPush";
import type { PushKeys } from "./pushKeys";

export const SINK_ORIGIN = "http://127.0.0.1:8080";

export const sinkEndpoint = (id: string): string => `${SINK_ORIGIN}${TEST_HOOK_PATHS.pushSinkEndpoint(id)}`;

export async function clearPushSink(request: APIRequestContext): Promise<void> {
  const response = await request.delete(TEST_HOOK_PATHS.pushSink);
  expect(response.ok()).toBe(true);
}

export async function clearSentNotifications(request: APIRequestContext): Promise<void> {
  const response = await request.delete(TEST_HOOK_PATHS.sent, { headers: { origin: new URL(INSTANCE_URL).origin } });
  expect(response.ok()).toBe(true);
}

export async function readSink(request: APIRequestContext, id: string): Promise<PushSinkRecord[]> {
  const response = await request.get(TEST_HOOK_PATHS.pushSink);
  expect(response.ok()).toBe(true);
  return pushSinkListSchema.parse(await response.json()).records.filter((record) => record.id === id);
}

export interface DecryptedPush {
  title: string;
  body: string;
  url: string;
  tag: string;
  kind: string;
  plaintext: string;
}

export function decryptRecords(records: PushSinkRecord[], keys: PushKeys): DecryptedPush[] {
  return records.map((record) => {
    const plaintext = decryptPush(Buffer.from(record.bodyBase64, "base64"), keys);
    return { ...(JSON.parse(plaintext) as Omit<DecryptedPush, "plaintext">), plaintext };
  });
}

export async function runNotificationsAt(request: APIRequestContext, at: string): Promise<TestRunResponse> {
  const response = await request.post(TEST_HOOK_PATHS.run, { data: { at } });
  expect(response.ok()).toBe(true);
  return testRunResponseSchema.parse(await response.json());
}
