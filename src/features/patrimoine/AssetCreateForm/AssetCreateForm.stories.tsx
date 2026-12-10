import type { Meta, StoryObj } from "@storybook/react-vite";
import { AssetCreateForm } from "./AssetCreateForm";

const meta = {
  title: "Patrimoine/AssetCreateForm",
  component: AssetCreateForm,
  args: { today: "2026-12-15", onSubmit: () => true, onCancel: () => {} },
} satisfies Meta<typeof AssetCreateForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
