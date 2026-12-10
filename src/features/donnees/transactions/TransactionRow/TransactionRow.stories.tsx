import type { Meta, StoryObj } from "@storybook/react-vite";
import { TransactionRow } from "./TransactionRow";
import { TRANSACTION_FIXTURE } from "./TransactionRow.fixtures";

const meta = {
  title: "Donnees/TransactionRow",
  component: TransactionRow,
  args: { transaction: TRANSACTION_FIXTURE, accountLabel: "Wise EUR", onOpen: () => {} },
} satisfies Meta<typeof TransactionRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Transfer: Story = { args: { transaction: { ...TRANSACTION_FIXTURE, amount: -1500, transferPairId: "p" } } };
export const Reconciled: Story = { args: { transaction: { ...TRANSACTION_FIXTURE, entryId: "e" } } };
