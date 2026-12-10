import { RATE_LIMIT } from "./auth.constants";

export interface RateLimitSlot {
  retryAfterSeconds: number | null;
  release: () => void;
}

export interface RateLimiter {
  reserve(ip: string): RateLimitSlot;
  clear(ip: string): void;
  trackedIps(): number;
}

const SWEEP_INTERVAL_MS = 60 * 1000;

function prune(list: number[], now: number): number[] {
  return list.filter((at) => now - at < RATE_LIMIT.windowMs);
}

function waitSeconds(list: number[], limit: number, now: number): number | null {
  if (list.length < limit) return null;
  const releaseAt = (list[list.length - limit] ?? now) + RATE_LIMIT.windowMs;
  return Math.max(1, Math.ceil((releaseAt - now) / 1000));
}

function removeOne(list: number[], at: number): number[] {
  const index = list.indexOf(at);
  return index === -1 ? list : [...list.slice(0, index), ...list.slice(index + 1)];
}

export function createRateLimiter(now: () => Date): RateLimiter {
  const perIp = new Map<string, number[]>();
  let global: number[] = [];
  let lastSweep = 0;

  function sweep(t: number): void {
    if (t - lastSweep < SWEEP_INTERVAL_MS) return;
    lastSweep = t;
    for (const [ip, list] of perIp) {
      const alive = prune(list, t);
      if (alive.length === 0) perIp.delete(ip);
      else perIp.set(ip, alive);
    }
  }

  function dropAttempt(ip: string, at: number): void {
    const own = removeOne(perIp.get(ip) ?? [], at);
    if (own.length === 0) perIp.delete(ip);
    else perIp.set(ip, own);
    global = removeOne(global, at);
  }

  return {
    reserve(ip) {
      const t = now().getTime();
      sweep(t);
      global = prune(global, t);
      const own = prune(perIp.get(ip) ?? [], t);
      const waits = [waitSeconds(own, RATE_LIMIT.perIp, t), waitSeconds(global, RATE_LIMIT.global, t)];
      const active = waits.filter((w): w is number => w !== null);
      if (active.length) {
        if (own.length === 0) perIp.delete(ip);
        return { retryAfterSeconds: Math.max(...active), release: () => {} };
      }
      perIp.set(ip, [...own, t]);
      global = [...global, t];
      return { retryAfterSeconds: null, release: () => dropAttempt(ip, t) };
    },
    clear(ip) {
      perIp.delete(ip);
    },
    trackedIps() {
      return perIp.size;
    },
  };
}
