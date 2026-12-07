/**
 * Pick one item with probability proportional to its weight.
 * `rand` is injectable so tests can be deterministic.
 */
export function weightedPick<T extends { weight: number }>(
  items: T[],
  rand: () => number = Math.random,
): T {
  const valid = items.filter((i) => i.weight > 0);
  if (valid.length === 0) throw new Error('Nothing to pick from');
  const total = valid.reduce((sum, i) => sum + i.weight, 0);
  let r = rand() * total;
  for (const item of valid) {
    r -= item.weight;
    if (r < 0) return item;
  }
  return valid[valid.length - 1];
}

export function newId(): string {
  return crypto.randomUUID();
}
