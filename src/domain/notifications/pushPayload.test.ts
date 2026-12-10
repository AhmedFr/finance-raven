import { describe, expect, it } from "vitest";
import { clockOf, sampleAlert } from "./notifications.fixtures";
import { pushPayload } from "./pushPayload";
import { testAlert } from "./testAlert";

describe("pushPayload", () => {
  it("maps an alert to a payload tagged by its key", () => {
    expect(pushPayload(sampleAlert())).toEqual({
      title: "URSSAF : déclaration et paiement avant le 31 déc.", body: "Détail.", url: "/impots",
      tag: "deadline:urssaf-x", kind: "deadline",
    });
  });

  it("uses the test kind for test keys", () => {
    expect(pushPayload(testAlert(clockOf("2026-12-15", 2))).kind).toBe("test");
  });

  it("stays under 3 kB even for huge alerts", () => {
    const huge = sampleAlert({ title: "t".repeat(5000), body: "é".repeat(9000) });
    expect(new TextEncoder().encode(JSON.stringify(pushPayload(huge))).length).toBeLessThan(3000);
  });
});
