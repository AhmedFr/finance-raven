import type { StoreApi } from "zustand";
import { createDefaultSetup } from "../domain/caisses";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import {
  withAllocationRemoved, withAllocationsAdded, withDismissed, withEnvelopeAdded, withEnvelopeMoved, withEnvelopeRemoved,
  withEnvelopeUpdated, withRuleSet, withTrackFrom,
} from "./caissesOps";
import { journalAllocationRemoved, journalAllocationsAdded } from "./journalRecorders";

type Set = StoreApi<AppStore>["setState"];
type CaissesKeys =
  | "setupCaisses" | "addEnvelope" | "updateEnvelope" | "removeEnvelope" | "moveEnvelope" | "setSplitRule"
  | "setTrackFrom" | "addAllocations" | "removeAllocation" | "dismissProposal";

export function createCaissesActions(set: Set): Pick<AppActions, CaissesKeys> {
  const patch = (fn: (c: AppStore["caisses"]) => AppStore["caisses"]) => set((s) => ({ caisses: fn(s.caisses) }));
  return {
    setupCaisses: (today) => {
      let done = false;
      set((s) => {
        if (s.caisses.setupAt !== null) return s;
        done = true;
        return { caisses: { ...s.caisses, ...createDefaultSetup(today, newId) } };
      });
      return done;
    },
    addEnvelope: (input) => {
      let created = null as ReturnType<typeof withEnvelopeAdded>["envelope"] | null;
      patch((c) => {
        const result = withEnvelopeAdded(c, input);
        created = result.envelope;
        return result.data;
      });
      return created as NonNullable<typeof created>;
    },
    updateEnvelope: (id, change) => patch((c) => withEnvelopeUpdated(c, id, change)),
    removeEnvelope: (id) => patch((c) => withEnvelopeRemoved(c, id)),
    moveEnvelope: (id, direction) => patch((c) => withEnvelopeMoved(c, id, direction)),
    setSplitRule: (rule) => patch((c) => withRuleSet(c, rule)),
    setTrackFrom: (date) => patch((c) => withTrackFrom(c, date)),
    addAllocations: (inputs) => {
      let added: ReturnType<typeof withAllocationsAdded>["added"] = [];
      set((s) => {
        const result = withAllocationsAdded(s.caisses, inputs);
        added = result.added;
        return { caisses: result.data, control: journalAllocationsAdded(s, result.added) };
      });
      return added;
    },
    removeAllocation: (id) =>
      set((s) => {
        const removed = s.caisses.allocations.find((a) => a.id === id);
        if (!removed) return s;
        return { caisses: withAllocationRemoved(s.caisses, id), control: journalAllocationRemoved(s, removed) };
      }),
    dismissProposal: (key) => patch((c) => withDismissed(c, key)),
  };
}
