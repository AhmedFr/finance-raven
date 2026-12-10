import { z } from "zod";
import { INSTANCE_CACHE_KEY } from "../instance.constants";

export type CacheStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const cachedDocumentSchema = z.object({
  revision: z.number().int().min(0),
  schemaVersion: z.number().int().min(1),
  state: z.record(z.string(), z.unknown()),
  savedAt: z.string(),
});

export type CachedDocument = z.infer<typeof cachedDocumentSchema>;

export function readCache(cache: CacheStorage): CachedDocument | null {
  try {
    const raw = cache.getItem(INSTANCE_CACHE_KEY);
    if (raw === null) return null;
    const parsed = cachedDocumentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function writeCache(cache: CacheStorage, doc: CachedDocument): void {
  try {
    cache.setItem(INSTANCE_CACHE_KEY, JSON.stringify(doc));
  } catch {
    return;
  }
}

export function clearCache(cache: CacheStorage): void {
  try {
    cache.removeItem(INSTANCE_CACHE_KEY);
  } catch {
    return;
  }
}
