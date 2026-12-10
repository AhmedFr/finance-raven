import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImportPreview } from "./ImportPreview";
import { PLAN_FIXTURE } from "./ImportPreview.fixtures";

const meta = { title: "Donnees/ImportPreview", component: ImportPreview, args: { plan: PLAN_FIXTURE, currency: "EUR" } } satisfies Meta<typeof ImportPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
