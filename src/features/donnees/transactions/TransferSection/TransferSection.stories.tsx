import type { Meta, StoryObj } from "@storybook/react-vite";
import { TRANSACTION_FIXTURE } from "../TransactionRow/TransactionRow.fixtures";
import { TransferSection } from "./TransferSection";

const meta = {
  title: "Donnees/TransferSection",
  component: TransferSection,
  args: { paired: false, candidates: [{ transaction: { ...TRANSACTION_FIXTURE, amount: 1500 }, accountLabel: "LCL" }], onUnpair: () => {}, onPair: () => {} },
} satisfies Meta<typeof TransferSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Candidates: Story = {};
export const Paired: Story = { args: { paired: true, candidates: [] } };
