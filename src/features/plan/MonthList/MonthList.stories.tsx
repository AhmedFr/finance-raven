import type { Meta, StoryObj } from "@storybook/react-vite";
import { envelopes, planMonth, realMonth } from "../testing/planFixtures";
import { MonthList } from "./MonthList";

const meta = { title: "Plan/MonthList", component: MonthList, args: { year: 2027, months: [realMonth, planMonth(2, { state: "current" })], envelopes, hasSplit: true } } satisfies Meta<typeof MonthList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
