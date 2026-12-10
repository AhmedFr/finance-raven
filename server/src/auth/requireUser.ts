import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "../app.types";
import { apiError } from "./apiError";

export const requireUser: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.var.user) return apiError(c, 401, "unauthorized");
  await next();
};
