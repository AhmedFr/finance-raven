import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ACCOUNTS, CAISSES } from "../proposal.fixtures";
import { SplitProposalSheet } from "./SplitProposalSheet";

const meta = {
  title: "Caisses/SplitProposalSheet",
  component: SplitProposalSheet,
  args: {
    caisses: CAISSES,
    accounts: ACCOUNTS,
    onClose: fn(),
    onDone: fn(),
    subject: { request: { kind: "receipt", entryId: "e1", transactionId: "t1" }, label: "Mission novembre", date: "2026-11-06", amount: 3000, fixedAccountId: "wise", entryId: "e1" },
  },
} satisfies Meta<typeof SplitProposalSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receipt: Story = {};
export const WithoutTransaction: Story = {
  args: { subject: { request: { kind: "receipt", entryId: "e1", transactionId: null }, label: "Mission novembre", date: "2026-11-06", amount: 3000, fixedAccountId: null, entryId: "e1" } },
};
export const TaxPayment: Story = {
  args: { subject: { request: { kind: "tax_payment", transactionId: "t2", ref: "urssaf:2026-Q3" }, label: "URSSAF", date: "2026-11-20", amount: 1234, fixedAccountId: "wise", entryId: null } },
};
