import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { CATEGORIES } from "../budgetMonth.fixtures";
import { UncategorizedQueue } from "./UncategorizedQueue";

const item = { transaction: makeTransaction({ id: "t1", rawLabel: "BOULANGERIE PAUL", counterparty: "Boulangerie Paul", amount: -4.8, date: "2026-12-03" }), eur: -4.8 };

const meta = {
  title: "Budget/UncategorizedQueue",
  component: UncategorizedQueue,
  args: {
    count: 3, item, accountLabel: "Revolut", chips: CATEGORIES, showInflows: false, hasInflows: true, ruleOn: false, match: "BOULANGERIE PAUL", busy: false,
    onPick: fn(), onShowInflowsChange: fn(), onSkip: fn(), onRuleToggle: fn(), onMatchChange: fn(),
  },
} satisfies Meta<typeof UncategorizedQueue>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithRule: Story = { args: { ruleOn: true } };
export const AllDone: Story = { args: { count: 0, item: null } };
export const InflowsShown: Story = { args: { showInflows: true } };
export const OnlyInflowsLeft: Story = { args: { count: 0, item: null } };
