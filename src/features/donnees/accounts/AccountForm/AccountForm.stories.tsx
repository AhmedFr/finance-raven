import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountForm } from "./AccountForm";

const meta = {
  title: "Donnees/AccountForm",
  component: AccountForm,
  args: { initial: null, onSubmit: () => {}, onCancel: () => {} },
} satisfies Meta<typeof AccountForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = {
  args: {
    initial: { id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: { date: "2026-11-01", amount: 500 } },
    onDelete: () => {},
  },
};
