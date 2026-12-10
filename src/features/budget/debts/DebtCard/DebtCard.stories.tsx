import type { Meta, StoryObj } from "@storybook/react-vite";
import { DebtCard } from "./DebtCard";

const debt = {
  id: "d", creditor: "Banque Exemple", amount: 3000, startDate: "2026-01-01", schedule: { monthlyAmount: 150, firstDueDate: "2026-01-05" },
  repayments: [{ id: "r1", date: "2026-01-05", amount: 150, transactionId: null }],
};

const meta = {
  title: "Budget/DebtCard",
  component: DebtCard,
  args: {
    debt, summary: { debtId: "d", repaid: 150, remaining: 2850, progress: 0.05, pace: 50, projectedEnd: "2030-06", settled: false },
    suggestions: [], today: "2026-12-15", onEdit: () => {}, onAddRepayment: () => {}, onRemoveRepayment: () => {}, onConfirmSuggestion: () => {},
  },
} satisfies Meta<typeof DebtCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Settled: Story = { args: { summary: { debtId: "d", repaid: 3000, remaining: 0, progress: 1, pace: null, projectedEnd: null, settled: true } } };
