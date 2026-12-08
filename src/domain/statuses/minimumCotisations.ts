export function minimumCotisationsWarning(cotisations: number, base: number): string[] {
  if (cotisations <= base) return [];
  return [
    `Les cotisations minimales TNS (${Math.round(cotisations)} €) dépassent la rémunération : le surplus est un coût personnel déduit du net.`,
  ];
}
