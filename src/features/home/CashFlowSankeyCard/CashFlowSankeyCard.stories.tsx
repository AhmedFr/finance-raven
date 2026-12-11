import type { Meta, StoryObj } from "@storybook/react-vite";
import { createLedger } from "../../../domain/ledger/ledger";
import { DEFAULT_FX_TO_EUR } from "../../../domain/rules/rules.constants";
import type { Entry, Profile } from "../../../domain/model.types";
import { CashFlowSankeyCard } from "./CashFlowSankeyCard";

const profile: Profile = {
  activity: "bnc_ssi",
  creationDate: "2025-10-24",
  urssafFrequency: "mensuelle",
  acre: false,
  versementLiberatoire: false,
  fiscalParts: 1,
  cfePerYear: 500,
  monthlyBudget: 1700,
  fxToEur: DEFAULT_FX_TO_EUR,
  rateOverrides: {},
  otherIncomeByYear: {},
};

const entries: Entry[] = [
  { id: "1", date: "2027-01-09", label: "Mission principale", amount: 6500, currency: "EUR", status: "prevu", sourceId: "s1", eurReceived: null, zone: "FR" },
  { id: "2", date: "2027-02-09", label: "Mission principale", amount: 6500, currency: "EUR", status: "prevu", sourceId: "s1", eurReceived: null, zone: "FR" },
  { id: "3", date: "2027-03-09", label: "Formation", amount: 1800, currency: "EUR", status: "prevu", sourceId: "s2", eurReceived: null, zone: "FR" },
];

const meta = {
  title: "Home/CashFlowSankeyCard",
  component: CashFlowSankeyCard,
  args: { year: 2027, ledger: createLedger(profile, entries) },
} satisfies Meta<typeof CashFlowSankeyCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
