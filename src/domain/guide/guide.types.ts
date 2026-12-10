export type GuideStepId = "start" | "accounts" | "caisses" | "budget" | "subscriptions" | "notifications";
export type TourStatus = "unseen" | "later" | "done";

export interface GuideData {
  skippedSteps: GuideStepId[];
  checklistHidden: boolean;
  tour: TourStatus;
  hiddenIntros: string[];
}

export interface ChecklistInput {
  mode: "local" | "instance";
  entriesCount: number;
  accountsCount: number;
  statementsCount: number;
  caissesSetUp: boolean;
  splitRuleLines: number;
  categoriesWithTarget: number;
  budgetTotalTarget: number | null;
  subscriptionsCount: number;
  notificationsEnabled: boolean | null;
}

export type StepState = "todo" | "done" | "skipped";

export interface ChecklistStep {
  id: GuideStepId;
  state: StepState;
}

export interface ChecklistStatus {
  steps: ChecklistStep[];
  doneCount: number;
  total: number;
  allSettled: boolean;
}
