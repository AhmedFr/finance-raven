import type { CacheStorage } from "./instanceCache";

export function createBrowserCache(): CacheStorage {
  const memory = new Map<string, string>();
  const attempt = <T>(fn: (s: Storage) => T, fallback: () => T): T => {
    try {
      return fn(window.localStorage);
    } catch {
      return fallback();
    }
  };
  return {
    getItem: (key) => attempt((s) => s.getItem(key), () => memory.get(key) ?? null),
    setItem: (key, value) => {
      memory.set(key, value);
      attempt((s) => s.setItem(key, value), () => undefined);
    },
    removeItem: (key) => {
      memory.delete(key);
      attempt((s) => s.removeItem(key), () => undefined);
    },
  };
}
