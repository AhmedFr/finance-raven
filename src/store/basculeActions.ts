import type { StoreApi } from "zustand";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import { withLag, withSegmentAdded, withSegmentRemoved, withSegmentUpdated } from "./basculeOps";
import { DEFAULT_SCENARIO } from "./defaults.constants";

type Set = StoreApi<AppStore>["setState"];
type BasculeKeys =
  | "addActivity" | "updateActivity" | "removeActivity"
  | "addProjectionSegment" | "updateProjectionSegment" | "removeProjectionSegment" | "setProjectionLag"
  | "updateScenario" | "addQuestion" | "updateQuestion" | "removeQuestion"
  | "addCharge" | "updateCharge" | "removeCharge" | "setAccountantMeetingDate" | "setGoals";

const hasSource = (s: AppStore, sourceId: string) => s.sources.some((x) => x.id === sourceId);

export function createBasculeActions(set: Set): Pick<AppActions, BasculeKeys> {
  const patchBascule = (fn: (b: AppStore["bascule"]) => AppStore["bascule"]) => set((s) => ({ bascule: fn(s.bascule) }));
  return {
    addActivity: (input) => {
      const activity = { ...input, id: newId() };
      patchBascule((b) => ({ ...b, activities: [...b.activities, activity] }));
      return activity;
    },
    updateActivity: (id, patch) =>
      patchBascule((b) => ({ ...b, activities: b.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
    removeActivity: (id) => patchBascule((b) => ({ ...b, activities: b.activities.filter((a) => a.id !== id) })),
    addProjectionSegment: (sourceId, input) => {
      const segment = { ...input, id: newId() };
      set((s) => (hasSource(s, sourceId) ? { bascule: withSegmentAdded(s.bascule, sourceId, segment) } : s));
      return segment;
    },
    updateProjectionSegment: (sourceId, segmentId, patch) =>
      patchBascule((b) => withSegmentUpdated(b, sourceId, segmentId, patch)),
    removeProjectionSegment: (sourceId, segmentId) => patchBascule((b) => withSegmentRemoved(b, sourceId, segmentId)),
    setProjectionLag: (sourceId, lag) => set((s) => (hasSource(s, sourceId) ? { bascule: withLag(s.bascule, sourceId, lag) } : s)),
    updateScenario: (year, patch) =>
      patchBascule((b) => {
        const current = b.scenarios.find((x) => x.year === year) ?? { year, ...DEFAULT_SCENARIO };
        const next = { ...current, ...patch };
        const known = b.scenarios.some((x) => x.year === year);
        return { ...b, scenarios: known ? b.scenarios.map((x) => (x.year === year ? next : x)) : [...b.scenarios, next] };
      }),
    addQuestion: (text) => {
      const question = { id: newId(), text, answer: null };
      patchBascule((b) => ({ ...b, questions: [...b.questions, question] }));
      return question;
    },
    updateQuestion: (id, patch) =>
      patchBascule((b) => ({ ...b, questions: b.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),
    removeQuestion: (id) => patchBascule((b) => ({ ...b, questions: b.questions.filter((q) => q.id !== id) })),
    addCharge: (input) => {
      const charge = { ...input, id: newId() };
      patchBascule((b) => ({ ...b, charges: [...b.charges, charge] }));
      return charge;
    },
    updateCharge: (id, patch) =>
      patchBascule((b) => ({ ...b, charges: b.charges.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
    removeCharge: (id) => patchBascule((b) => ({ ...b, charges: b.charges.filter((c) => c.id !== id) })),
    setAccountantMeetingDate: (date) => patchBascule((b) => ({ ...b, accountantMeetingDate: date })),
    setGoals: (text) => patchBascule((b) => ({ ...b, goals: text })),
  };
}
