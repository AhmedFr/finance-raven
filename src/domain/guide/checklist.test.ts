import { describe, expect, it } from "vitest";
import { checklistStatus, stepDone } from "./checklist";
import type { ChecklistInput } from "./guide.types";

const EMPTY: ChecklistInput = {
  mode: "local", entriesCount: 0, accountsCount: 0, statementsCount: 0, caissesSetUp: false, splitRuleLines: 0,
  categoriesWithTarget: 0, budgetTotalTarget: null, subscriptionsCount: 0, notificationsEnabled: null,
};
const input = (patch: Partial<ChecklistInput>): ChecklistInput => ({ ...EMPTY, ...patch });

describe("stepDone", () => {
  it("start needs an entry", () => {
    expect(stepDone("start", EMPTY)).toBe(false);
    expect(stepDone("start", input({ entriesCount: 1 }))).toBe(true);
  });
  it("accounts needs an account and a statement", () => {
    expect(stepDone("accounts", input({ accountsCount: 1 }))).toBe(false);
    expect(stepDone("accounts", input({ statementsCount: 1 }))).toBe(false);
    expect(stepDone("accounts", input({ accountsCount: 1, statementsCount: 1 }))).toBe(true);
  });
  it("caisses needs the setup and a rule line", () => {
    expect(stepDone("caisses", input({ caissesSetUp: true }))).toBe(false);
    expect(stepDone("caisses", input({ splitRuleLines: 2 }))).toBe(false);
    expect(stepDone("caisses", input({ caissesSetUp: true, splitRuleLines: 2 }))).toBe(true);
  });
  it("budget needs a category target or a total target", () => {
    expect(stepDone("budget", EMPTY)).toBe(false);
    expect(stepDone("budget", input({ budgetTotalTarget: 0 }))).toBe(false);
    expect(stepDone("budget", input({ categoriesWithTarget: 1 }))).toBe(true);
    expect(stepDone("budget", input({ budgetTotalTarget: 500 }))).toBe(true);
  });
  it("subscriptions needs one subscription", () => {
    expect(stepDone("subscriptions", EMPTY)).toBe(false);
    expect(stepDone("subscriptions", input({ subscriptionsCount: 1 }))).toBe(true);
  });
  it("notifications needs a known enabled channel", () => {
    expect(stepDone("notifications", EMPTY)).toBe(false);
    expect(stepDone("notifications", input({ notificationsEnabled: false }))).toBe(false);
    expect(stepDone("notifications", input({ notificationsEnabled: true }))).toBe(true);
  });
});

describe("checklistStatus", () => {
  it("omits notifications in local mode and keeps it in instance mode", () => {
    expect(checklistStatus(EMPTY, []).steps.map((s) => s.id)).toEqual(["start", "accounts", "caisses", "budget", "subscriptions"]);
    const instance = checklistStatus(input({ mode: "instance" }), []);
    expect(instance.total).toBe(6);
    expect(instance.steps[5]).toEqual({ id: "notifications", state: "todo" });
  });
  it("starts with nothing done and not settled", () => {
    expect(checklistStatus(EMPTY, [])).toMatchObject({ doneCount: 0, total: 5, allSettled: false });
  });
  it("counts done and skipped steps", () => {
    const status = checklistStatus(input({ entriesCount: 1 }), ["budget"]);
    expect(status.doneCount).toBe(2);
    expect(status.steps.find((s) => s.id === "budget")?.state).toBe("skipped");
  });
  it("keeps a done step done when it is also skipped", () => {
    expect(checklistStatus(input({ entriesCount: 1 }), ["start"]).steps[0].state).toBe("done");
  });
  it("is settled when no step is todo", () => {
    expect(checklistStatus(EMPTY, ["start", "accounts", "caisses", "budget", "subscriptions"]).allSettled).toBe(true);
    expect(checklistStatus(input({ mode: "instance" }), ["start", "accounts", "caisses", "budget", "subscriptions"]).allSettled).toBe(false);
  });
});
