import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeExitYear } from "../calendar.fixtures";
import { ExitYearRow } from "./ExitYearRow";

const meta = {
  title: "Bascule/ExitYearRow",
  component: ExitYearRow,
  args: { year: makeExitYear() },
  decorators: [(Story) => <ul style={{ margin: 0, padding: 0 }}><Story /></ul>],
} satisfies Meta<typeof ExitYearRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoRisk: Story = {};
export const Mixed: Story = {
  args: {
    year: makeExitYear({
      caReal: 30_000, caPlanned: 10_000, caProjected: 40_000, caTotal: 80_000, ratio: 0.42,
      cap: { kind: "mixed", globalCap: 188_700, servicesCap: 77_700 },
    }),
  },
};
export const FirstYearOver: Story = {
  args: { year: makeExitYear({ caReal: 40_000, caProjected: 45_000, caTotal: 85_000, ratio: 1.09, over: true, status: "first_year_over" }) },
};
export const ExitRequired: Story = {
  args: { year: makeExitYear({ year: 2028, caReal: 30_000, caProjected: 60_000, caTotal: 90_000, ratio: 1.16, over: true, status: "exit_required", exitDate: "2029-01-01", basis: "projected" }) },
};
export const OutOfMicro: Story = { args: { year: makeExitYear({ year: 2029, status: "out_of_micro" }) } };
