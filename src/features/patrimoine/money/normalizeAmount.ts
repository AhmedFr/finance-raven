export const normalizeAmount = (x: number): number => {
  if (!Number.isFinite(x)) return 0;
  return Math.round(x * 100) / 100 || 0;
};
