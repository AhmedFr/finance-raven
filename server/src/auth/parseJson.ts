import type { Context } from "hono";
import type { ZodType, z } from "zod";

export async function parseJson<S extends ZodType>(c: Context, schema: S): Promise<z.infer<S> | null> {
  if (!c.req.header("content-type")?.includes("application/json")) return null;
  const body: unknown = await c.req.json().catch(() => undefined);
  const parsed = schema.safeParse(body);
  return parsed.success ? parsed.data : null;
}
