import type { Meta, StoryObj } from "@storybook/react-vite";
import { NetWorthChart } from "./NetWorthChart";
import { CURVE_FIXTURE } from "../testing/patrimoineFixtures";

const meta = { title: "Patrimoine/NetWorthChart", component: NetWorthChart } satisfies Meta<typeof NetWorthChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { points: CURVE_FIXTURE } };
export const Empty: Story = { args: { points: [] } };
