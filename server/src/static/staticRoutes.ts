import { basename } from "node:path";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import type { AppEnv } from "../app.types";
import { ASSET_CACHE_CONTROL, ASSETS_PREFIX, INDEX_FILE, REVALIDATED_FILES, REVALIDATE_CACHE_CONTROL } from "./static.constants";

function cacheControlFor(path: string, contentType: string | null): string | null {
  if (path.startsWith(ASSETS_PREFIX)) return ASSET_CACHE_CONTROL;
  const isHtml = contentType?.startsWith("text/html") ?? false;
  return isHtml || REVALIDATED_FILES.has(basename(path)) ? REVALIDATE_CACHE_CONTROL : null;
}

export function createStaticRoutes(webDist: string): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();
  const files = serveStatic({ root: webDist });
  const fallback = serveStatic({ root: webDist, path: INDEX_FILE });

  routes.use("*", async (c, next) => {
    await next();
    if (c.res.status !== 200) return;
    const value = cacheControlFor(c.req.path, c.res.headers.get("content-type"));
    if (value !== null) c.res.headers.set("Cache-Control", value);
  });
  routes.use("*", files);
  routes.get("*", async (c, next) => {
    if (c.req.path.startsWith(ASSETS_PREFIX)) return next();
    return fallback(c, next);
  });

  return routes;
}
