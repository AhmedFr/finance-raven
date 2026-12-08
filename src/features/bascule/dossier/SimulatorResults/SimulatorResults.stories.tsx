import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SAMPLE_INPUT, SAMPLE_RESULTS } from "./SimulatorResults.fixtures";
import { SimulatorResults } from "./SimulatorResults";

const meta = {
  title: "Bascule/Dossier/SimulatorResults",
  component: SimulatorResults,
  args: { years: [2026, 2027, 2028], year: 2027, onYearChange: fn(), input: SAMPLE_INPUT, results: SAMPLE_RESULTS },
} satisfies Meta<typeof SimulatorResults>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { input: null, results: null } };
