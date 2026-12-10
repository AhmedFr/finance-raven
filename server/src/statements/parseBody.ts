import type { Context } from "hono";
import type { ZodType } from "zod";

export async function parseBody<T>(c: Context, schema: ZodType<T>): Promise<T | null> {
  const body: unknown = await c.req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  return parsed.success ? parsed.data : null;
}
