import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleRemainderSection } from "./RuleRemainderSection";

const meta = {
  title: "Caisses/RuleRemainderSection",
  component: RuleRemainderSection,
  args: {
    envelopes: [
      { id: "p", label: "Précaution", goal: 500, targetDate: null, accountId: null, priority: 0, kind: "epargne" },
      { id: "j", label: "Projets", goal: null, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
    ],
    shares: [{ envelopeId: "p", percent: "60", capAtGoal: true }, { envelopeId: "j", percent: "40", capAtGoal: false }],
    total: 100,
    onChange: () => {},
    onAdd: () => {},
    onRemove: () => {},
  },
} satisfies Meta<typeof RuleRemainderSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
