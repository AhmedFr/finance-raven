import type { Meta, StoryObj } from "@storybook/react-vite";

import { MonthStateTag } from "./MonthStateTag";

const meta = { title: "Plan/MonthStateTag", component: MonthStateTag, args: { state: "future" } } satisfies Meta<typeof MonthStateTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
