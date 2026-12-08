import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProjectionList } from "./ProjectionList";
import { RECEIPTS, ROWS } from "./ProjectionList.fixtures";

const meta = { title: "Bascule/ProjectionList", component: ProjectionList, args: { rows: ROWS, receipts: RECEIPTS, onRemoveSegment: fn() } } satisfies Meta<typeof ProjectionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { rows: [], receipts: [] } };
