import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { requestLog } from "./requestLog";

describe("requestLog", () => {
  it("writes one JSON line per request", async () => {
    const lines: string[] = [];
    const app = new Hono();
    app.use(requestLog((l) => lines.push(l)));
    app.get("/x", (c) => c.text("ok", 201));
    await app.request("/x");
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0] ?? "")).toMatchObject({ method: "GET", path: "/x", status: 201 });
  });
});
