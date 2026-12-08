import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeExitYear } from "../calendar.fixtures";
import { ExitFrise } from "./ExitFrise";

const meta = {
  title: "Bascule/ExitFrise",
  component: ExitFrise,
  args: {
    years: [
      makeExitYear({ year: 2026, caReal: 22_000, caPlanned: 4_000, caTotal: 26_000, ratio: 0.33 }),
      makeExitYear({ year: 2027, caReal: 20_000, caProjected: 62_000, caTotal: 82_000, ratio: 1.06, over: true, status: "first_year_over", basis: "projected" }),
      makeExitYear({ year: 2028, caProjected: 90_000, caTotal: 90_000, ratio: 1.16, over: true, status: "exit_required", exitDate: "2029-01-01", basis: "projected" }),
      makeExitYear({ year: 2029, caProjected: 90_000, caTotal: 90_000, ratio: 1.16, status: "out_of_micro" }),
    ],
  },
} satisfies Meta<typeof ExitFrise>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
