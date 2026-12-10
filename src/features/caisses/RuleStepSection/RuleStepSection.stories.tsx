import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleStepSection } from "./RuleStepSection";

const envelopes = [
  { id: "r", label: "Réserve fiscale", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" as const },
  { id: "v", label: "Vie courante", goal: null, targetDate: null, accountId: null, priority: 1, kind: "vie_courante" as const },
];
const meta = {
  title: "Caisses/RuleStepSection",
  component: RuleStepSection,
  args: { title: "1. Réserve fiscale", envelopes, envelopeId: "r", onEnvelope: () => {}, valueLabel: "Pourcentage du brut", value: "25", onValue: () => {} },
} satisfies Meta<typeof RuleStepSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
