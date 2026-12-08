import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProjectionForm } from "./ProjectionForm";

const meta = {
  title: "Bascule/ProjectionForm",
  component: ProjectionForm,
  args: {
    sources: [
      { id: "a", name: "Atelier Lumen", currency: "EUR", zone: "FR" },
      { id: "b", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" },
    ],
    defaultDate: "2027-01-01",
    lags: { b: 1 },
    onSubmit: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof ProjectionForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
