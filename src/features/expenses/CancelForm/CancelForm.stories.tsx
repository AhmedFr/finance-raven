import type { Meta, StoryObj } from "@storybook/react-vite";
import { CancelForm } from "./CancelForm";

const subscription = {
  id: "s1", label: "Streaming", scope: "perso" as const, categoryId: "loisirs", endDate: null,
  prices: [{ id: "p1", from: "2025-01-01", amount: 10, currency: "EUR" as const, period: "mensuel" as const, planLabel: null }],
};

const meta = {
  title: "Expenses/CancelForm",
  component: CancelForm,
  args: { subscription, today: "2026-10-09", onSubmit: () => undefined, onResume: () => undefined, onCancel: () => undefined },
} satisfies Meta<typeof CancelForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {};
export const AlreadyCancelled: Story = { args: { subscription: { ...subscription, endDate: "2026-12-31" } } };
