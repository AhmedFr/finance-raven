import type { MiddlewareHandler } from "hono";
import { jsonError } from "./errors";

export const requireJson: MiddlewareHandler = async (c, next) => {
  if (!c.req.header("content-type")?.toLowerCase().includes("application/json")) {
    return jsonError(c, 400, "invalid_request");
  }
  await next();
};
