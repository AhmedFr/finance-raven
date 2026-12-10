export function previewText(count: number): string {
  if (count === 0) return "Aucune transaction à classer avec tes règles";
  if (count === 1) return "1 transaction non classée sera classée";
  return `${count} transactions non classées seront classées`;
}

export function appliedText(count: number): string {
  return count === 1 ? "1 transaction classée" : `${count} transactions classées`;
}
