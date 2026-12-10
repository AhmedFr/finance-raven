import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ApiErrorCode } from "./apiContract";

export function apiError(c: Context, status: ContentfulStatusCode, error: ApiErrorCode, message?: string) {
  return c.json(message ? { error, message } : { error }, status);
}

export function rateLimited(c: Context, retryAfterSeconds: number) {
  c.header("Retry-After", String(retryAfterSeconds));
  return c.json({ error: "rate_limited" as const, retryAfterSeconds }, 429);
}
