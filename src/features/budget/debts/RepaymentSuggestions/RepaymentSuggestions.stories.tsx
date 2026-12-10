import type { Meta, StoryObj } from "@storybook/react-vite";
import { RepaymentSuggestions } from "./RepaymentSuggestions";

const meta = {
  title: "Budget/RepaymentSuggestions",
  component: RepaymentSuggestions,
  args: { items: [{ suggestion: { id: "debt:t1", debtId: "d", transactionId: "t1", date: "2026-12-05", amount: 150, score: 3 }, label: "Prêt Banque Exemple" }], onConfirm: () => {} },
} satisfies Meta<typeof RepaymentSuggestions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
