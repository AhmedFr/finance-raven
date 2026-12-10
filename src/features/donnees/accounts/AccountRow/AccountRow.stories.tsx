import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountRow } from "./AccountRow";

const meta = {
  title: "Donnees/AccountRow",
  component: AccountRow,
  args: {
    account: { id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
    balance: { amount: 1987.5, date: "2026-11-25", source: "releve" },
    lastStatement: "2026-11-25",
    onOpen: () => {},
  },
} satisfies Meta<typeof AccountRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoStatement: Story = { args: { balance: null, lastStatement: null } };
