import type { Meta, StoryObj } from "@storybook/react-vite";
import { FxNote } from "./FxNote";

const meta = {
  title: "Components/FxNote",
  component: FxNote,
  args: {
    currencies: ["USD", "GBP"],
    quotes: {
      USD: { currency: "USD", rate: 0.87, date: "2026-12-30", source: "bce" },
      GBP: { currency: "GBP", rate: 1.17, date: null, source: "profil" },
      CHF: { currency: "CHF", rate: 1.07, date: null, source: "profil" },
    },
  },
} satisfies Meta<typeof FxNote>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
