import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { EnvelopeRow } from "./EnvelopeRow";

const meta = {
  title: "Caisses/EnvelopeRow",
  component: EnvelopeRow,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  args: {
    view: {
      envelope: { id: "p", label: "Précaution", goal: 1000, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
      balance: 500,
      progress: 0.5,
      projection: { reached: false, monthlyPace: 100, date: "2027-03-15", basis: "receipts", until: null },
    },
    first: false,
    last: false,
    onMove: () => {},
  },
} satisfies Meta<typeof EnvelopeRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const First: Story = { args: { first: true } };
