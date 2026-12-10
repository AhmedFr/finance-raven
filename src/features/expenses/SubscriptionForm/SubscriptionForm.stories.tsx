import type { Meta, StoryObj } from "@storybook/react-vite";
import { SubscriptionForm } from "./SubscriptionForm";

const meta = {
  title: "Expenses/SubscriptionForm",
  component: SubscriptionForm,
  args: { initial: null, today: "2026-10-09", onSubmit: () => undefined, onRemovePrice: () => undefined, onCancel: () => undefined },
} satisfies Meta<typeof SubscriptionForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Editing: Story = {
  args: {
    initial: {
      id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "logiciels-services", endDate: null,
      prices: [
        { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
        { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
      ],
    },
  },
};
