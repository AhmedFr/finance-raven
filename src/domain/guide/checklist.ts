import { GUIDE_STEP_IDS } from "./guide.constants";
import type { ChecklistInput, ChecklistStatus, GuideStepId, StepState } from "./guide.types";

const RULES: Record<GuideStepId, (input: ChecklistInput) => boolean> = {
  start: (i) => i.entriesCount > 0,
  accounts: (i) => i.accountsCount > 0 && i.statementsCount > 0,
  caisses: (i) => i.caissesSetUp && i.splitRuleLines > 0,
  budget: (i) => i.categoriesWithTarget > 0 || (i.budgetTotalTarget ?? 0) > 0,
  subscriptions: (i) => i.subscriptionsCount > 0,
  notifications: (i) => i.notificationsEnabled === true,
};

export function stepDone(id: GuideStepId, input: ChecklistInput): boolean {
  return RULES[id](input);
}

export function checklistStatus(input: ChecklistInput, skipped: readonly GuideStepId[]): ChecklistStatus {
  const ids = GUIDE_STEP_IDS.filter((id) => id !== "notifications" || input.mode === "instance");
  const steps = ids.map((id) => {
    const state: StepState = stepDone(id, input) ? "done" : skipped.includes(id) ? "skipped" : "todo";
    return { id, state };
  });
  const todo = steps.filter((s) => s.state === "todo").length;
  return { steps, doneCount: steps.length - todo, total: steps.length, allSettled: todo === 0 };
}
