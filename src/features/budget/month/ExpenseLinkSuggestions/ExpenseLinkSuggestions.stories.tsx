import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { ExpenseLinkSuggestions } from "./ExpenseLinkSuggestions";

const meta = {
  title: "Budget/ExpenseLinkSuggestions",
  component: ExpenseLinkSuggestions,
  args: {
    suggestions: [{ id: "subscription:t1:s1", kind: "subscription", transactionId: "t1", targetId: "s1", targetLabel: "Spotify", month: "2026-12", score: 2 }],
    transactions: [makeTransaction({ id: "t1", rawLabel: "SPOTIFY", counterparty: "Spotify", amount: -11.99, date: "2026-12-04" })],
    monthText: "décembre 2026",
    confirmingId: null,
    onConfirm: fn(),
  },
} satisfies Meta<typeof ExpenseLinkSuggestions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
