import { useMemo } from "react";
import { checklistStatus } from "../../../domain/guide";
import type { ChecklistStatus, GuideStepId } from "../../../domain/guide";
import { useAppStore } from "../../../store/appStore";
import { useChecklistInput } from "./useChecklistInput";

export interface ChecklistModel {
  status: ChecklistStatus;
  entriesCount: number;
  skip(id: GuideStepId): void;
  restore(id: GuideStepId): void;
  hide(): void;
}

export function useChecklist(): ChecklistModel {
  const input = useChecklistInput();
  const skipped = useAppStore((s) => s.guide.skippedSteps);
  const skip = useAppStore((s) => s.skipGuideStep);
  const restore = useAppStore((s) => s.restoreGuideStep);
  const hide = useAppStore((s) => s.hideChecklist);
  const status = useMemo(() => checklistStatus(input, skipped), [input, skipped]);
  return { status, entriesCount: input.entriesCount, skip, restore, hide };
}
