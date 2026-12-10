import type { Allocation, CaissesData, Envelope } from "../../../domain/caisses";
import { defaultCaisses } from "../../../domain/caisses";
import { useAppStore } from "../../../store/appStore";

export const envelope = (over: Partial<Envelope> = {}): Envelope => ({
  id: "e1", label: "Précaution", goal: null, targetDate: null, accountId: null, priority: 0, kind: "epargne", ...over,
});

export const allocation = (over: Partial<Allocation> = {}): Allocation => ({
  id: "al1", envelopeId: "e1", date: "2026-11-06", amount: 100, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null, ...over,
});

export const caissesData = (over: Partial<CaissesData> = {}): CaissesData => ({
  ...defaultCaisses(), setupAt: "2026-11-01", trackFrom: "2026-11-01", ...over,
});

export function seedCaisses(over: Partial<CaissesData> | null = null) {
  useAppStore.setState({ caisses: over === null ? defaultCaisses() : caissesData(over) });
}
