import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvelopeForm } from "./EnvelopeForm";

const meta = {
  title: "Caisses/EnvelopeForm",
  component: EnvelopeForm,
  args: { initial: null, accounts: [], reserveTaken: false, onSubmit: () => {}, onCancel: () => {} },
} satisfies Meta<typeof EnvelopeForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = {
  args: { initial: { id: "p", label: "Précaution", goal: 500, targetDate: null, accountId: null, priority: 1, kind: "epargne" }, reserveTaken: true },
};
