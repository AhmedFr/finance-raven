import type { GuideData, GuideStepId } from "../domain/guide";

export function withStepSkipped(guide: GuideData, id: GuideStepId): GuideData {
  return guide.skippedSteps.includes(id) ? guide : { ...guide, skippedSteps: [...guide.skippedSteps, id] };
}

export function withStepRestored(guide: GuideData, id: GuideStepId): GuideData {
  return guide.skippedSteps.includes(id) ? { ...guide, skippedSteps: guide.skippedSteps.filter((s) => s !== id) } : guide;
}

export function withIntroHidden(guide: GuideData, pageId: string): GuideData {
  return guide.hiddenIntros.includes(pageId) ? guide : { ...guide, hiddenIntros: [...guide.hiddenIntros, pageId] };
}
