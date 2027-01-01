import type { Meta, StoryObj } from "@storybook/react-vite";
import { SimulatorControls } from "./SimulatorControls";

const meta = {
  title: "Bascule/SimulatorControls",
  component: SimulatorControls,
  args: {
    years: [2026, 2027, 2028],
    year: 2027,
    values: { year: 2027, revenue: 60000, annualCharges: 1000, salaryShare: 0.5, dividendShare: 0.5, fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2 },
    revenueHint: "Calendrier : 60 000 € (réel 20 000 €, prévu 10 000 €, projeté 30 000 €)",
    chargesHint: "Par défaut : charges du dossier 600 € + dépenses pro 400 €",
    onYearChange: () => undefined,
    onChange: () => undefined,
    onReset: () => undefined,
  },
} satisfies Meta<typeof SimulatorControls>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
