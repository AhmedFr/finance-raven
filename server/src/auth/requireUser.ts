import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "../app.types";
import { jsonError } from "../http";

export const requireUser: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.var.user) return jsonError(c, 401, "unauthorized");
  await next();
};
