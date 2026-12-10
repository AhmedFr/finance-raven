import { RATE_LIMIT } from "./auth.constants";

export interface RateLimiter {
  retryAfterSeconds(ip: string): number | null;
  fail(ip: string): void;
  clear(ip: string): void;
}

function prune(list: number[], now: number): number[] {
  return list.filter((at) => now - at < RATE_LIMIT.windowMs);
}

function waitSeconds(list: number[], limit: number, now: number): number | null {
  if (list.length < limit) return null;
  const releaseAt = (list[list.length - limit] ?? now) + RATE_LIMIT.windowMs;
  return Math.max(1, Math.ceil((releaseAt - now) / 1000));
}

export function createRateLimiter(now: () => Date): RateLimiter {
  const perIp = new Map<string, number[]>();
  let global: number[] = [];

  return {
    retryAfterSeconds(ip) {
      const t = now().getTime();
      global = prune(global, t);
      const own = prune(perIp.get(ip) ?? [], t);
      perIp.set(ip, own);
      const waits = [waitSeconds(own, RATE_LIMIT.perIp, t), waitSeconds(global, RATE_LIMIT.global, t)];
      const active = waits.filter((w): w is number => w !== null);
      return active.length ? Math.max(...active) : null;
    },
    fail(ip) {
      const t = now().getTime();
      perIp.set(ip, [...prune(perIp.get(ip) ?? [], t), t]);
      global = [...prune(global, t), t];
    },
    clear(ip) {
      perIp.delete(ip);
    },
  };
}
