// Pure geometry for the wheel. Angles are degrees, measured clockwise from 12 o'clock,
// in the wheel's own (unrotated) frame. The pointer sits at 12 o'clock.

export interface Slice {
  start: number;
  end: number;
}

// Faded western tones: rust, mustard, dusty teal, saddle, sage, brick, denim, tan.
const PALETTE = ['#a3412a', '#c8962e', '#4f7c78', '#7a5232', '#6d7f45', '#8c3320', '#4d6582', '#b07a45', '#5e4a6e', '#9c6b2f'];

export function sliceColor(i: number): string {
  return PALETTE[i % PALETTE.length];
}

/** Slice sizes are proportional to weight, so the picture matches the real odds. */
export function buildSlices(weights: number[]): Slice[] {
  const total = weights.reduce((s, w) => s + w, 0);
  let cursor = 0;
  return weights.map((w) => {
    const start = cursor;
    cursor += (w / total) * 360;
    return { start, end: cursor };
  });
}

const mod360 = (a: number) => ((a % 360) + 360) % 360;

/**
 * The absolute rotation that spins forward from `current` by at least `fullSpins` turns
 * and stops with the pointer inside `slice` (avoiding the very edges).
 */
export function targetRotation(current: number, slice: Slice, rand: () => number = Math.random, fullSpins = 5): number {
  const span = slice.end - slice.start;
  const margin = span * 0.15;
  const landAt = slice.start + margin + rand() * (span - 2 * margin);
  const desired = mod360(360 - landAt);
  return Math.ceil(current / 360) * 360 + fullSpins * 360 + desired;
}

/** Which slice is under the pointer for a given rotation. */
export function sliceAtPointer(rotation: number, slices: Slice[]): number {
  const a = mod360(360 - mod360(rotation));
  const i = slices.findIndex((s) => a >= s.start && a < s.end);
  return i === -1 ? slices.length - 1 : i;
}

/** Point on a circle of radius r around (c, c) at `angle` degrees clockwise from 12 o'clock. */
export function polar(c: number, r: number, angle: number): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [c + r * Math.sin(rad), c - r * Math.cos(rad)];
}

export function slicePath(c: number, r: number, s: Slice): string {
  const [x1, y1] = polar(c, r, s.start);
  const [x2, y2] = polar(c, r, s.end);
  const large = s.end - s.start > 180 ? 1 : 0;
  return `M ${c} ${c} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}
