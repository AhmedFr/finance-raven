import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ReserveSuggestionCard } from "./ReserveSuggestionCard";

const meta = {
  title: "Caisses/ReserveSuggestionCard",
  component: ReserveSuggestionCard,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
  args: {
    year: 2027,
    currentYear: 2027,
    microExitYear: null,
    suggestion: {
      year: 2027,
      revenue: { received: 3000, planned: 2000, projected: 5000, total: 10000 },
      social: 2460,
      cfp: 20,
      incomeTax: 220,
      versementLiberatoire: true,
      total: 2700,
      exactPercent: 27,
      percent: 27,
    },
    state: "available",
    quotes: {
      USD: { currency: "USD", rate: 0.9, date: null, source: "profil" },
      GBP: { currency: "GBP", rate: 1.15, date: null, source: "profil" },
      CHF: { currency: "CHF", rate: 1.05, date: null, source: "profil" },
    },
    currencies: [],
    onApply: () => {},
  },
} satisfies Meta<typeof ReserveSuggestionCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Applied: Story = { args: { state: "to_save" } };
export const AfterMicro: Story = { args: { microExitYear: 2027 } };
export const NoRevenue: Story = { args: { suggestion: null } };
