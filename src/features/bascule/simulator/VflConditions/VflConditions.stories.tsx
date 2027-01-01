import type { Meta, StoryObj } from "@storybook/react-vite";
import { vflConditions } from "../../../../domain/statuses/vflConditions";
import { VflConditions } from "./VflConditions";

const conditions = vflConditions({ year: 2027, parts: 1, creationDate: "2025-03-10", today: "2027-01-01" });

const meta = {
  title: "Bascule/VflConditions",
  component: VflConditions,
  args: { year: 2027, parts: 1, active: false, conditions },
} satisfies Meta<typeof VflConditions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
