import type { MiddlewareHandler } from "hono";

export type LogWriter = (line: string) => void;

export function requestLog(write: LogWriter): MiddlewareHandler {
  return async (c, next) => {
    const started = performance.now();
    await next();
    const ms = Math.round(performance.now() - started);
    write(JSON.stringify({ method: c.req.method, path: c.req.path, status: c.res.status, ms }));
  };
}
