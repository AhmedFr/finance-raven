import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleExample } from "./RuleExample";

const meta = {
  title: "Caisses/RuleExample",
  component: RuleExample,
  args: {
    gross: "3000",
    onGross: () => {},
    result: {
      lines: [
        { envelopeId: "r", label: "Réserve fiscale", amount: 750, capped: false, step: "percent_of_gross" },
        { envelopeId: "p", label: "Précaution", amount: 500, capped: true, step: "remainder" },
      ],
      unallocated: 0,
    },
  },
} satisfies Meta<typeof RuleExample>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
