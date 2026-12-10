import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { ExpenseLinkCard } from "./ExpenseLinkCard";

const meta = {
  title: "Budget/ExpenseLinkCard",
  component: ExpenseLinkCard,
  args: {
    suggestion: { id: "subscription:t1:s1", kind: "subscription", transactionId: "t1", targetId: "s1", targetLabel: "Spotify", month: "2026-12", score: 2 },
    transaction: makeTransaction({ id: "t1", rawLabel: "SPOTIFY", counterparty: "Spotify", amount: -11.99, date: "2026-12-04" }),
    monthText: "décembre 2026",
    onConfirm: fn(),
  },
} satisfies Meta<typeof ExpenseLinkCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
