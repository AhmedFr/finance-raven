import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActivityForm } from "./ActivityForm";

const sources = [
  { id: "s1", name: "Acme Inc.", currency: "USD" as const, zone: "HORS_UE" as const },
  { id: "s2", name: "Studio Nord", currency: "EUR" as const, zone: "FR" as const },
];

const meta = {
  title: "Bascule/ActivityForm",
  component: ActivityForm,
  args: { initial: null, sources, defaultNature: "bnc", onSubmit: () => undefined, onCancel: () => undefined },
} satisfies Meta<typeof ActivityForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Editing: Story = {
  args: {
    initial: {
      id: "a1", label: "Atelier Lumen", nature: "bic_services", status: "a_declarer", sourceIds: ["s2"],
      invoiceMentions: ["TVA non applicable, art. 293 B du CGI"], insurance: "RC pro", notes: "Atelier en ligne",
    },
  },
};
