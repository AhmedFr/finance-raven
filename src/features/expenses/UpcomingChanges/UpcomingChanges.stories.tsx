import type { Meta, StoryObj } from "@storybook/react-vite";
import { UpcomingChanges } from "./UpcomingChanges";

const price = (id: string, from: string, amount: number) => ({ id, from, amount, currency: "EUR" as const, period: "mensuel" as const, planLabel: null });

const meta = {
  title: "Expenses/UpcomingChanges",
  component: UpcomingChanges,
  args: {
    changes: [
      { kind: "price", subscriptionId: "s1", label: "Stockage cloud", date: "2027-01-01", effectiveDate: "2027-01-01", previous: price("a", "2026-01-01", 10), next: price("b", "2027-01-01", 20) },
      { kind: "cancel", subscriptionId: "s2", label: "Streaming", date: "2027-02-28", effectiveDate: "2027-03-01", previous: price("c", "2026-01-01", 8) },
    ],
  },
} satisfies Meta<typeof UpcomingChanges>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { changes: [] } };
