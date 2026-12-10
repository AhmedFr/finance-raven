import type { Check, ChecksInput } from "./checks.types";

export function controlCheck({ controlTodo }: ChecksInput): Check | null {
  if (!controlTodo || controlTodo <= 0) return null;
  return {
    id: "control",
    tone: "warn",
    title: controlTodo === 1 ? "1 point de contrôle à traiter" : `${controlTodo} points de contrôle à traiter`,
    body: "Ouvre Contrôle pour voir quoi corriger.",
  };
}
