import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SAMPLE_BEST, SAMPLE_CURRENT } from "./BestSplitPanel.fixtures";
import { BestSplitPanel } from "./BestSplitPanel";

const meta = {
  title: "Bascule/BestSplitPanel",
  component: BestSplitPanel,
  args: { best: SAMPLE_BEST, current: SAMPLE_CURRENT, onUse: fn() },
} satisfies Meta<typeof BestSplitPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { best: undefined } };
