import { describe, expect, it, vi } from "vitest";
import { createDb } from "./client";

describe("createDb", () => {
  it("logs one JSON line instead of crashing when the pool emits an error", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const handle = createDb("postgres://unused@localhost:1/none");
    expect(() => handle.pool.emit("error", new Error("connection terminated"))).not.toThrow();
    expect(spy).toHaveBeenCalledTimes(1);
    const line = JSON.parse(String(spy.mock.calls[0]?.[0])) as { level: string; error: string };
    expect(line).toMatchObject({ level: "error", error: "connection terminated" });
    spy.mockRestore();
    await handle.close();
  });
});
