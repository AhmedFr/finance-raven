import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MonthSwitch } from "./MonthSwitch";

const meta = { title: "Budget/MonthSwitch", component: MonthSwitch, args: { label: "décembre 2026", onPrevious: fn(), onNext: fn() } } satisfies Meta<typeof MonthSwitch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
