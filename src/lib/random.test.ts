import { describe, expect, it } from 'vitest';
import { weightedPick } from './random';

describe('weightedPick', () => {
  const items = [
    { id: 'a', weight: 1 },
    { id: 'b', weight: 3 },
  ];

  it('maps the random number onto weight ranges', () => {
    expect(weightedPick(items, () => 0).id).toBe('a');
    expect(weightedPick(items, () => 0.24).id).toBe('a');
    expect(weightedPick(items, () => 0.26).id).toBe('b');
    expect(weightedPick(items, () => 0.9999).id).toBe('b');
  });

  it('roughly respects weights over many picks', () => {
    let b = 0;
    for (let i = 0; i < 10_000; i++) if (weightedPick(items).id === 'b') b++;
    expect(b / 10_000).toBeGreaterThan(0.7);
    expect(b / 10_000).toBeLessThan(0.8);
  });

  it('ignores zero weights and throws when empty', () => {
    expect(weightedPick([{ id: 'x', weight: 0 }, { id: 'y', weight: 1 }], () => 0).id).toBe('y');
    expect(() => weightedPick([])).toThrow();
  });
});
