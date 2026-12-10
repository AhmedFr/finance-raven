import type { Meta, StoryObj } from "@storybook/react-vite";
import { PriceHistory } from "./PriceHistory";

const meta = {
  title: "Expenses/PriceHistory",
  component: PriceHistory,
  args: {
    prices: [
      { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
      { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
    ],
    today: "2026-10-09",
    onRemove: () => undefined,
  },
} satisfies Meta<typeof PriceHistory>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
