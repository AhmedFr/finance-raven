import { Hono } from "hono";
import { accountSchema } from "../../../src/domain/statements/statements.schema";
import { STATEMENTS_API_PATHS } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { listAccounts, removeAccount, upsertAccount } from "./accountsRepository";
import { parseBody } from "./parseBody";

export function createAccountRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.accounts, async (c) => c.json({ accounts: await listAccounts(deps.db) }));

  routes.put("/api/accounts/:id", requireJson, async (c) => {
    const account = await parseBody(c, accountSchema);
    if (!account || account.id !== c.req.param("id")) return jsonError(c, 400, "invalid_request");
    await upsertAccount(deps.db, account);
    return c.json(account);
  });

  routes.delete("/api/accounts/:id", async (c) => c.json({ removed: await removeAccount(deps.db, c.req.param("id")) }));

  return routes;
}
