import { describe, expect, it } from 'vitest';
import { holesPath, liquidAt, liquidLoops, loopsPath, mixBlob, roundRectPath, sdRoundRect, smin } from '../src/components/widgets/glass-liquid-33';

const box = (x: number, y: number, w: number, h: number, r = 0) => ({ x, y, w, h, r });
const bounds = (l: number[]) => {
  const xs = l.filter((_, i) => i % 2 === 0);
  const ys = l.filter((_, i) => i % 2 === 1);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};

describe('17.33 liquid glass: the field', () => {
  it('measures a rounded rectangle', () => {
    expect(sdRoundRect(5, 5, box(0, 0, 10, 10))).toBeCloseTo(-5);
    expect(sdRoundRect(15, 5, box(0, 0, 10, 10))).toBeCloseTo(5);
    // a full radius makes a circle
    expect(sdRoundRect(5, 13, box(0, 0, 10, 10, 5))).toBeCloseTo(3);
    expect(sdRoundRect(10 + 3 / Math.SQRT2 + 5 * (1 - 1 / Math.SQRT2), 0 - 3 / Math.SQRT2 - 5 * (1 - 1 / Math.SQRT2), box(0, 0, 10, 10, 5))).toBeGreaterThan(0);
  });

  it('smooths the minimum only within k', () => {
    expect(smin(1, 1, 4)).toBeCloseTo(0);
    expect(smin(0, 10, 4)).toBe(0);
    expect(smin(3, 5, 0)).toBe(3);
    expect(smin(2, 2.5, 4)).toBeLessThan(2);
  });

  it('joins two bodies once k is more than twice the gap', () => {
    const a = box(0, 0, 40, 40, 20);
    const b = box(60, 0, 40, 40, 20);
    expect(liquidAt([a, b], 0, 50, 20)).toBeGreaterThan(0);
    expect(liquidAt([a, b], 44, 50, 20)).toBeLessThan(0);
  });
});

describe('17.33 liquid glass: the outline', () => {
  it('traces one body as one closed loop around it', () => {
    const out = liquidLoops([box(10, 20, 100, 40, 20)], 0);
    expect(out.loops).toHaveLength(1);
    const b = bounds(out.loops[0]);
    expect(b.x0).toBeGreaterThan(8.5);
    expect(b.x0).toBeLessThan(11.5);
    expect(b.x1).toBeGreaterThan(108.5);
    expect(b.x1).toBeLessThan(111.5);
    expect(b.y0).toBeGreaterThan(18.5);
    expect(b.y1).toBeLessThan(61.5);
  });

  it('keeps bodies apart without k and melts them with it (the neck)', () => {
    const a = box(0, 0, 80, 40, 20);
    const b = box(100, 0, 40, 40, 20);
    expect(liquidLoops([a, b], 0).loops).toHaveLength(2);
    expect(liquidLoops([a, b], 8).loops).toHaveLength(2);
    expect(liquidLoops([a, b], 60).loops).toHaveLength(1);
  });

  it('draws nothing for empty bodies', () => {
    expect(liquidLoops([], 10).loops).toEqual([]);
    expect(liquidLoops([box(0, 0, 0, 10)], 10).loops).toEqual([]);
  });

  it('caps the grid for large boxes', () => {
    const out = liquidLoops([box(0, 0, 3000, 2000, 40)], 0);
    expect(out.loops).toHaveLength(1);
  });

  it('writes paths', () => {
    const out = liquidLoops([box(0, 0, 20, 20, 10)], 0);
    const d = loopsPath(out.loops, out.x, out.y);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(loopsPath([])).toBe('');
    const rr = roundRectPath(box(0, 0, 40, 20, 10), 0, 0, 1);
    expect(rr).toContain('A9 9');
    expect(rr.startsWith('M10 1')).toBe(true);
    expect(roundRectPath(box(0, 0, 1, 1), 0, 0, 1)).toBe('');
  });

  it('merges overlapping holes into one', () => {
    const one = holesPath([box(0, 0, 40, 40, 20), box(20, 0, 40, 40, 20)], 0, 0, 0.75);
    expect(one.match(/M/g)).toHaveLength(1);
    expect(holesPath([box(0, 0, 40, 40, 20)], 0, 0, 0)).toContain('A');
    expect(holesPath([], 0, 0, 0)).toBe('');
  });

  it('blends bodies', () => {
    expect(mixBlob(box(0, 0, 10, 10, 5), box(10, 20, 30, 10, 0), 0.5)).toEqual({ x: 5, y: 10, w: 20, h: 10, r: 2.5 });
    expect(mixBlob(box(0, 0, 10, 10), box(0, 0, 0, 0), 2).w).toBe(0);
  });
});
