export const INSERT_CHUNK_SIZE = 500;

export function chunk<T>(items: readonly T[], size = INSERT_CHUNK_SIZE): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
