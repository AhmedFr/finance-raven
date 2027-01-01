import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeFxCases } from "../calendar.fixtures";
import { FxCasesCard } from "./FxCasesCard";

const meta = {
  title: "Bascule/FxCasesCard",
  component: FxCasesCard,
  args: { cases: makeFxCases([null, "2029-01-01", "2029-01-01"]), currencies: ["USD"], today: "2027-03-01" },
} satisfies Meta<typeof FxCasesCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
