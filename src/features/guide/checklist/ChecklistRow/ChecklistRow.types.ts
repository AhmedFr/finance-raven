import type { GuideStepId, StepState } from "../../../../domain/guide";

export interface ChecklistRowProps {
  id: GuideStepId;
  state: StepState;
  onSkip(id: GuideStepId): void;
  onRestore(id: GuideStepId): void;
  onLoadDemo?: () => void;
}
