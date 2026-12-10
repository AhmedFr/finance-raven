import type { Meta, StoryObj } from "@storybook/react-vite";
import { SubscriptionsSection } from "./SubscriptionsSection";

const meta = {
  title: "Expenses/SubscriptionsSection",
  component: SubscriptionsSection,
  args: {
    today: "2026-10-09",
    fx: { USD: 0.9, GBP: 1.15, CHF: 1.05 },
    subscriptions: [
      {
        id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "logiciels-services", endDate: null,
        prices: [
          { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: "1 To" },
          { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
        ],
      },
      {
        id: "s2", label: "Streaming", scope: "perso", categoryId: "loisirs", endDate: "2026-09-30",
        prices: [{ id: "p3", from: "2025-01-01", amount: 12, currency: "EUR", period: "mensuel", planLabel: null }],
      },
    ],
  },
} satisfies Meta<typeof SubscriptionsSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { subscriptions: [] } };
