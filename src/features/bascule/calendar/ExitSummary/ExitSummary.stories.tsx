import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExitSummary } from "./ExitSummary";

const meta = { title: "Bascule/ExitSummary", component: ExitSummary, args: { exitDate: null, basis: null, horizonYear: 2030, today: "2027-01-01" } } satisfies Meta<typeof ExitSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoExit: Story = {};
export const ProjectedExit: Story = { args: { exitDate: "2028-01-01", basis: "projected" } };
export const RealExit: Story = { args: { exitDate: "2027-01-01", basis: "real" } };
