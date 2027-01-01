import type { Meta, StoryObj } from "@storybook/react-vite";
import { suggestion, totals } from "../testing/planFixtures";
import { PlanSummary } from "./PlanSummary";

const meta = { title: "Plan/PlanSummary", component: PlanSummary, args: { year: 2027, totals, suggestion } } satisfies Meta<typeof PlanSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
