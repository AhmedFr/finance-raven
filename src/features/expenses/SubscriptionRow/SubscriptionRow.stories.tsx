import type { Meta, StoryObj } from "@storybook/react-vite";
import { SubscriptionRow } from "./SubscriptionRow";

const meta = {
  title: "Expenses/SubscriptionRow",
  component: SubscriptionRow,
  decorators: [(Story) => <ul style={{ padding: 0, margin: 0 }}><Story /></ul>],
  args: {
    subscription: {
      id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "logiciels-services", endDate: null,
      prices: [
        { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: "1 To" },
        { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
      ],
    },
    today: "2026-10-09",
    confirmingDelete: false,
    onEdit: () => undefined,
    onChangePrice: () => undefined,
    onCancelSubscription: () => undefined,
    onDelete: () => undefined,
    onCancelDelete: () => undefined,
  },
} satisfies Meta<typeof SubscriptionRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithPriceChange: Story = {};
export const Ending: Story = { args: { subscription: { ...meta.args.subscription, prices: [meta.args.subscription.prices[0]], endDate: "2026-12-31" } } };
export const Ended: Story = { args: { subscription: { ...meta.args.subscription, prices: [meta.args.subscription.prices[0]], endDate: "2026-09-30" } } };
export const Confirming: Story = { args: { confirmingDelete: true } };
