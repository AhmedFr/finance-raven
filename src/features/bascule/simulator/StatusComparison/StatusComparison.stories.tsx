import type { Meta, StoryObj } from "@storybook/react-vite";
import { buildComparison } from "../../../../domain/statuses/comparison";
import { SAMPLE_COMPARISON_RESULTS } from "./StatusComparison.fixtures";
import { StatusComparison } from "./StatusComparison";

const meta = {
  title: "Bascule/StatusComparison",
  component: StatusComparison,
  args: { rows: buildComparison({ results: SAMPLE_COMPARISON_RESULTS, currentMicro: "bareme", outOfMicro: false, vflDeadlinePassed: false }), year: 2027 },
} satisfies Meta<typeof StatusComparison>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OutOfMicro: Story = { args: { rows: buildComparison({ results: SAMPLE_COMPARISON_RESULTS, currentMicro: "vfl", outOfMicro: true, vflDeadlinePassed: false }) } };
export const VflTooLate: Story = { args: { rows: buildComparison({ results: SAMPLE_COMPARISON_RESULTS, currentMicro: "bareme", outOfMicro: false, vflDeadlinePassed: true }) } };
