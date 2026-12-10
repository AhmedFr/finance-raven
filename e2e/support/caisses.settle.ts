export interface ServerCaisses {
  setupAt: string | null;
  envelopes: Array<{ id: string; label: string; goal: number | null; accountId: string | null }>;
  allocations: Array<{ envelopeId: string; amount: number; origin: string }>;
  rule: { steps: Array<{ kind: string; percent?: number }> };
}

export type Settle = (check: (caisses: ServerCaisses) => boolean) => Promise<void>;

export const noSettle: Settle = async () => {};

export const envelopeNamed = (caisses: ServerCaisses, label: string) =>
  caisses.envelopes.find((envelope) => envelope.label === label);
