import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExpenseKpis } from "./ExpenseKpis";

const meta = { title: "Expenses/ExpenseKpis", component: ExpenseKpis, args: { kpis: { spentThisMonth: 1234, monthlyNow: 48, next: null } } } satisfies Meta<typeof ExpenseKpis>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoChange: Story = {};
export const WithChange: Story = {
  args: {
    kpis: {
      spentThisMonth: 1234,
      monthlyNow: 48,
      next: {
        monthlyAfter: 58,
        change: {
          kind: "price", subscriptionId: "s", label: "Stockage cloud", date: "2027-01-01", effectiveDate: "2027-01-01",
          previous: { id: "a", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
          next: { id: "b", from: "2027-01-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
        },
      },
    },
  },
};
