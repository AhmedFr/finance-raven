import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { createAccountRoutes } from "./accountRoutes";
import { createDataRoutes } from "./dataRoutes";
import { createMappingRoutes } from "./mappingRoutes";
import { createStatementRoutes } from "./statementRoutes";
import { createTransactionRoutes } from "./transactionRoutes";

export const STATEMENTS_GUARDED_PREFIXES = [
  "/api/accounts",
  "/api/statements",
  "/api/transactions",
  "/api/balances",
  "/api/mappings",
  "/api/statements-data",
  "/api/fx",
] as const;

export function createStatementsRoutes(deps: AppDeps): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  routes.route("/", createAccountRoutes(deps));
  routes.route("/", createStatementRoutes(deps));
  routes.route("/", createTransactionRoutes(deps));
  routes.route("/", createMappingRoutes(deps));
  routes.route("/", createDataRoutes(deps));
  return routes;
}
