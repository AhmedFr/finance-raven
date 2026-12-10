import type { Meta, StoryObj } from "@storybook/react-vite";
import { DebtForm } from "./DebtForm";

const meta = { title: "Budget/DebtForm", component: DebtForm, args: { initial: null, defaultDate: "2026-12-15", onSubmit: () => {}, onCancel: () => {} } } satisfies Meta<typeof DebtForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = {
  args: {
    initial: { id: "d", creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" }, repayments: [] },
    onDelete: () => {},
  },
};
