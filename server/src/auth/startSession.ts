import type { Context } from "hono";
import type { AppDeps, CurrentUser } from "../app.types";
import type { AuthResponse } from "./apiContract";
import { writeSessionCookie } from "./sessionCookie";
import { createSession } from "./sessions";

export async function startSession(c: Context, deps: AppDeps, user: CurrentUser, status: 200 | 201) {
  const { token } = await createSession(deps, user.id, c.req.header("user-agent") ?? null);
  writeSessionCookie(c, deps.config, token);
  const body: AuthResponse = { user: { email: user.email } };
  return c.json(body, status);
}
