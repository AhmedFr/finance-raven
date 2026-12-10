import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RuleApplyOffer } from "./RuleApplyOffer";

const meta = { title: "Budget/RuleApplyOffer", component: RuleApplyOffer, args: { count: 3, onApply: fn() } } satisfies Meta<typeof RuleApplyOffer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
