import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { KeyDatesCard } from "./KeyDatesCard";

const meta = {
  title: "Bascule/KeyDatesCard",
  component: KeyDatesCard,
  args: {
    meetingDate: "2027-03-20",
    onMeetingDateChange: fn(),
    keyDates: [
      { id: "vfl", kind: "vfl_option", date: "2027-09-30", title: "Option versement libératoire", detail: "Avant le 30 septembre", tone: "warn" },
      { id: "cfe", kind: "cfe", date: "2027-12-15", title: "CFE", detail: "Paiement avant le 15 décembre", tone: "neutral" },
      { id: "tva", kind: "tva_base", date: null, title: "Seuil de TVA", detail: "Franchise en base", tone: "good" },
    ],
  },
} satisfies Meta<typeof KeyDatesCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { keyDates: [], meetingDate: null } };
