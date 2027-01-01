import type { Meta, StoryObj } from "@storybook/react-vite";
import { totals } from "../testing/planFixtures";
import { FxCases } from "./FxCases";

const meta = { title: "Plan/FxCases", component: FxCases, args: {
    currencies: ["USD"],
    quotes: { USD: { currency: "USD", rate: 0.87, date: "2026-12-30", source: "bce" }, GBP: { currency: "GBP", rate: 1.16, date: null, source: "profil" }, CHF: { currency: "CHF", rate: 1.07, date: null, source: "profil" } },
    cases: [{ id: "low", factor: 0.95, totals }, { id: "mid", factor: 1, totals }, { id: "high", factor: 1.05, totals }],
  } } satisfies Meta<typeof FxCases>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
