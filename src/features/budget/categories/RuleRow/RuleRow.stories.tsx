import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleRow } from "./RuleRow";

const meta = {
  title: "Budget/RuleRow",
  component: RuleRow,
  args: {
    rule: { id: "r", match: "EDF", categoryId: "maison", accountId: null, sign: "debit", priority: 1, createdAt: "2026-01-01T00:00:00.000Z" },
    categoryLabel: "Maison", accountLabel: null, isFirst: false, isLast: false, onMove: () => {}, onEdit: () => {}, onDelete: () => {},
  },
} satisfies Meta<typeof RuleRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAccount: Story = { args: { accountLabel: "Wise EUR", isFirst: true } };
