import { z } from "zod";
import { INSTANCE_PENDING_KEY } from "../instance.constants";
import { cachedDocumentSchema, type CacheStorage } from "./instanceCache";

const inFlightSchema = z.object({ revision: cachedDocumentSchema.shape.revision, hash: z.string() });

const pendingSchema = cachedDocumentSchema.omit({ revision: true }).extend({
  baseRevision: cachedDocumentSchema.shape.revision,
  user: z.string().min(1),
  inFlight: inFlightSchema.nullable(),
});

export type PendingEdit = z.infer<typeof pendingSchema>;

export function readPending(cache: CacheStorage): PendingEdit | null {
  try {
    const raw = cache.getItem(INSTANCE_PENDING_KEY);
    if (raw === null) return null;
    const parsed = pendingSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function writePending(cache: CacheStorage, edit: PendingEdit): void {
  try {
    cache.setItem(INSTANCE_PENDING_KEY, JSON.stringify(edit));
  } catch {
    return;
  }
}

export function clearPending(cache: CacheStorage): void {
  try {
    cache.removeItem(INSTANCE_PENDING_KEY);
  } catch {
    return;
  }
}
