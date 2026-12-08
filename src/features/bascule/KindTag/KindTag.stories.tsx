import type { Meta, StoryObj } from "@storybook/react-vite";
import { KindTag } from "./KindTag";

const meta = { title: "Bascule/KindTag", component: KindTag, args: { kind: "real" } } satisfies Meta<typeof KindTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Real: Story = {};
export const Planned: Story = { args: { kind: "planned" } };
export const Projected: Story = { args: { kind: "projected" } };
