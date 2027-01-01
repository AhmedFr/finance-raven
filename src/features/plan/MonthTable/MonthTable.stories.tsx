import type { Meta, StoryObj } from "@storybook/react-vite";
import { envelopes, planMonth, realMonth, totals } from "../testing/planFixtures";
import { MonthTable } from "./MonthTable";

const meta = { title: "Plan/MonthTable", component: MonthTable, args: { year: 2027, months: [realMonth, planMonth(2)], totals, envelopes, hasSplit: true } } satisfies Meta<typeof MonthTable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
