import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActivityRow } from "./ActivityRow";

const meta = {
  title: "Bascule/ActivityRow",
  component: ActivityRow,
  decorators: [(Story) => <ul style={{ padding: 0, margin: 0 }}><Story /></ul>],
  args: {
    activity: {
      id: "a1", label: "Atelier Lumen", nature: "bnc", status: "a_declarer", sourceIds: ["s1"],
      invoiceMentions: ["TVA non applicable, art. 293 B du CGI"], insurance: "RC pro", notes: "Ateliers en ligne",
    },
    sourceNames: ["Acme Inc.", "Studio Nord"],
    capText: "Plafond 2026 : 83 600 € (services)",
    hint: "Modifie l'activité sur le guichet unique avant de facturer.",
    confirmingDelete: false,
    onEdit: () => undefined,
    onDelete: () => undefined,
    onCancelDelete: () => undefined,
  },
} satisfies Meta<typeof ActivityRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ToDeclare: Story = {};
export const Declared: Story = { args: { hint: null, activity: { ...meta.args.activity, status: "declaree" } } };
export const Confirming: Story = { args: { confirmingDelete: true } };
