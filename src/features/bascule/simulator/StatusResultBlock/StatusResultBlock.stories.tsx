import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusResultBlock } from "./StatusResultBlock";

const meta = {
  title: "Bascule/StatusResultBlock",
  component: StatusResultBlock,
  decorators: [(Story) => <ul style={{ padding: 0, margin: 0 }}><Story /></ul>],
  args: {
    best: false,
    result: {
      option: "eurl_is", label: "EURL à l'IS", available: true, warnings: [],
      netInPocket: { low: 31000, mid: 36000, high: 41000 }, leftInCompany: { low: 6000, mid: 8000, high: 9500 },
      remuneration: 20000, dividends: 6000, cotisations: 7000, incomeTax: 3000, corporateTax: 3500, dividendTax: 1800,
      fixedCosts: 1500, retirementQuarters: 4, assumptions: [],
    },
  },
} satisfies Meta<typeof StatusResultBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Best: Story = { args: { best: true } };
export const NoQuarters: Story = {
  args: { result: { ...meta.args.result, option: "sasu_is", label: "SASU à l'IS", retirementQuarters: 0, warnings: ["Sans salaire, aucun trimestre de retraite n'est validé."] } },
};
export const Unavailable: Story = {
  args: { result: { ...meta.args.result, available: false, warnings: ["Option indisponible au-dessus du plafond."] } },
};
