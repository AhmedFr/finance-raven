import type { Meta, StoryObj } from "@storybook/react-vite";

import { YearSelect } from "./YearSelect";

const meta = { title: "Plan/YearSelect", component: YearSelect, args: { years: [2026, 2027, 2028], value: 2027, onChange: () => undefined } } satisfies Meta<typeof YearSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
