import { describe, expect, it } from "vitest";
import { clockOf } from "./notifications.fixtures";
import { testAlert } from "./testAlert";

describe("testAlert", () => {
  it("builds a weekly summary alert with a test key", () => {
    const alert = testAlert(clockOf("2026-12-15", 2, "10:05"));
    expect(alert).toMatchObject({
      key: "test:2026-12-15T10:05", kind: "weekly_summary", title: "Notification de test", url: "/reglages",
    });
  });
});
