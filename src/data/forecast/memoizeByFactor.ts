export function memoizeByFactor<T>(build: (factor: number) => T): (factor: number) => T {
  const cache = new Map<number, T>();
  return (factor) => {
    const known = cache.get(factor);
    if (known !== undefined) return known;
    const built = build(factor);
    cache.set(factor, built);
    return built;
  };
}
