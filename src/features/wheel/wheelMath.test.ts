import { describe, expect, it } from 'vitest';
import { buildSlices, sliceAtPointer, targetRotation } from './wheelMath';

describe('wheelMath', () => {
  it('builds slices proportional to weight', () => {
    const s = buildSlices([1, 1, 2]);
    expect(s[0]).toEqual({ start: 0, end: 90 });
    expect(s[1]).toEqual({ start: 90, end: 180 });
    expect(s[2]).toEqual({ start: 180, end: 360 });
  });

  it('always lands on the target slice and always spins forward', () => {
    const slices = buildSlices([1, 2, 3, 1, 5, 1, 1]);
    let rotation = 0;
    for (let trial = 0; trial < 200; trial++) {
      const target = trial % slices.length;
      const next = targetRotation(rotation, slices[target], Math.random);
      expect(next - rotation).toBeGreaterThanOrEqual(5 * 360);
      expect(sliceAtPointer(next, slices)).toBe(target);
      rotation = next;
    }
  });

  it('stays away from slice edges', () => {
    const slices = buildSlices([1, 1, 1, 1]);
    for (const r of [0, 0.5, 0.99999]) {
      expect(sliceAtPointer(targetRotation(0, slices[2], () => r), slices)).toBe(2);
    }
  });
});
