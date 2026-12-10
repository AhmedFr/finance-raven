import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { ApiErrorCode } from "../shared";

export function jsonError(c: Context, status: ContentfulStatusCode, error: ApiErrorCode, message?: string) {
  return c.json(message === undefined ? { error } : { error, message }, status);
}

export function rateLimited(c: Context, retryAfterSeconds: number) {
  c.header("Retry-After", String(retryAfterSeconds));
  return c.json({ error: "rate_limited" as const, retryAfterSeconds }, 429);
}
