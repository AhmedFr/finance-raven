import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvelopeSummary } from "./EnvelopeSummary";

const meta = {
  title: "Caisses/EnvelopeSummary",
  component: EnvelopeSummary,
  args: {
    view: {
      envelope: { id: "p", label: "Précaution", goal: 500, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
      balance: 250,
      progress: 0.5,
      projection: { reached: false, monthlyPace: 100, date: "2027-03-15", basis: "receipts", until: null },
    },
  },
} satisfies Meta<typeof EnvelopeSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
