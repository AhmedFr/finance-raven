import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { makeProfile } from "../testing/fixtures";
import { buildChecks } from "./checks";

const ledger = createLedger(makeProfile({ creationDate: "2025-01-10" }), []);
const run = (controlTodo?: number) =>
  buildChecks({ ledger, year: 2026, today: "2026-12-10", lastExportAt: null, controlTodo }).filter((c) => c.id === "control");

describe("controlCheck", () => {
  it("is absent without points to handle", () => {
    expect(run()).toEqual([]);
    expect(run(0)).toEqual([]);
  });

  it("uses the singular for one point", () => {
    expect(run(1)).toEqual([{
      id: "control", tone: "warn", title: "1 point de contrôle à traiter", body: "Ouvre Contrôle pour voir quoi corriger.",
    }]);
  });

  it("counts several points", () => {
    expect(run(3)[0].title).toBe("3 points de contrôle à traiter");
  });
});
