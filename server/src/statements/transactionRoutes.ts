import { Hono } from "hono";
import { STATEMENTS_API_PATHS, patchTransactionsRequestSchema } from "../../../src/instance/api/statementsContract";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError, requireJson } from "../http";
import { listBalances, listTransactions } from "./listRepository";
import { parseBody } from "./parseBody";
import { patchTransactions } from "./transactionPatchRepository";

export function createTransactionRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.get(STATEMENTS_API_PATHS.transactions, async (c) => c.json({ transactions: await listTransactions(deps.db) }));

  routes.patch(STATEMENTS_API_PATHS.transactions, requireJson, async (c) => {
    const body = await parseBody(c, patchTransactionsRequestSchema);
    if (!body) return jsonError(c, 400, "invalid_request");
    await deps.db.transaction((tx) => patchTransactions(tx, body.patches));
    return c.body(null, 204);
  });

  routes.get(STATEMENTS_API_PATHS.balances, async (c) => c.json({ balances: await listBalances(deps.db) }));

  return routes;
}
