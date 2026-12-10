/**
 * `<mo-celebrate>`: pure helpers for the intensity row, the level words and the confetti physics. Nothing here touches
 * the DOM, so the maths is testable on its own. Original implementation after a celebrate-intensity control shared on X
 * (see docs/celebrate.md); no outside code, art or wording.
 */

/** The confetti shapes: paper strips, squares, dots and curly ribbons. */
export type PieceShape = 'strip' | 'square' | 'dot' | 'curl';

/** One piece in flight. Positions in CSS px, speeds in px/s, angles in radians. */
export interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  /** phase of the paper flip (the piece reads as turning over in the air) */
  flip: number;
  flipSpeed: number;
  /** phase and size of the side-to-side flutter */
  sway: number;
  swayAmp: number;
  size: number;
  shape: PieceShape;
  color: string;
  age: number;
  life: number;
  /** under reduced motion a piece only shows and fades where it is */
  still?: boolean;
}

/** The default palette: blue, orange, teal, pink, violet, green, yellow and cobalt, as in a paper party popper. */
export const CONFETTI_COLORS = ['#2f6fde', '#f28c28', '#14a3c7', '#ef5b7a', '#7c5ce0', '#1f9d6b', '#f2c230', '#1c3fae'];

export const DEFAULT_LEVELS = ['Subtle', 'Cheerful', 'Party', 'Wild', 'Maximum'];

const SHAPES: PieceShape[] = ['strip', 'square', 'dot', 'curl'];

/** A small seeded random generator (mulberry32), so a row of dots looks the same on every render. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The level words from an attribute: `|`-separated, blanks dropped; the defaults when nothing is left. */
export function parseLevels(text: string | null | undefined): string[] {
  const out = String(text ?? '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
  return out.length ? out : [...DEFAULT_LEVELS];
}

/** Colours from an attribute (space- or comma-separated); the default palette when none is given. */
export function parseColors(text: string | null | undefined): string[] {
  const out = String(text ?? '')
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 16);
  return out.length ? out : [...CONFETTI_COLORS];
}

/** The number of steps on the row, 5–30 (20 by default). */
export function clampSteps(n: number): number {
  return Number.isFinite(n) ? Math.min(30, Math.max(5, Math.round(n))) : 20;
}

/** A value on the row, 1–steps. */
export function clampValue(n: number, steps: number): number {
  return Number.isFinite(n) ? Math.min(steps, Math.max(1, Math.round(n))) : Math.min(steps, 3);
}

/** The word for a value: the row is cut into as many equal bands as there are words, the last word only at the top. */
export function levelFor(value: number, steps: number, levels: string[]): string {
  const words = levels.length ? levels : DEFAULT_LEVELS;
  if (words.length === 1) return words[0];
  if (value >= steps) return words[words.length - 1];
  const f = (Math.max(1, value) - 1) / Math.max(1, steps - 1);
  return words[Math.min(words.length - 2, Math.floor(f * (words.length - 1)))];
}

/** How a dot on the row looks once it is filled: the same shape, colour and tilt every time for that index. */
export function dotLook(index: number, colors: string[]): { shape: PieceShape; color: string; tilt: number } {
  const r = seeded(index * 7919 + 17);
  const shape = index % 3 === 2 ? 'dot' : r() < 0.5 ? 'strip' : 'square';
  const palette = colors.length ? colors : CONFETTI_COLORS;
  return { shape, color: palette[index % palette.length], tilt: Math.round((r() * 60 - 30) * 10) / 10 };
}

/**
 * What one press throws for a value: `burst` pieces from the button, `rain` pieces across the top of the screen (only
 * near the top of the row, so the last steps fill the screen), and the burst's speed and spread.
 */
export function burstPlan(value: number, steps: number): { burst: number; rain: number; speed: number; spread: number } {
  const f = steps > 1 ? (Math.min(steps, Math.max(1, value)) - 1) / (steps - 1) : 1;
  const burst = Math.round(10 + 470 * Math.pow(f, 1.8));
  const rain = f > 0.7 ? Math.round(1100 * Math.pow((f - 0.7) / 0.3, 1.6)) : 0;
  return { burst, rain, speed: Math.round((520 + 900 * f) * 10) / 10, spread: Math.round((50 + 80 * f) * 10) / 10 };
}

/** A new piece thrown up from (x, y): spread in degrees around straight up, speed in px/s. */
export function launchPiece(rand: () => number, x: number, y: number, speed: number, spread: number, colors: string[]): Piece {
  const angle = ((-90 + (rand() - 0.5) * spread) * Math.PI) / 180;
  const v = speed * (0.45 + rand() * 0.75);
  return piece(rand, x + (rand() - 0.5) * 24, y, Math.cos(angle) * v, Math.sin(angle) * v, colors);
}

/** A new piece falling in from above the top edge, somewhere across `width`. */
export function rainPiece(rand: () => number, width: number, colors: string[]): Piece {
  return piece(rand, rand() * width, -20 - rand() * 260, (rand() - 0.5) * 80, 60 + rand() * 220, colors);
}

function piece(rand: () => number, x: number, y: number, vx: number, vy: number, colors: string[]): Piece {
  const palette = colors.length ? colors : CONFETTI_COLORS;
  const shape = SHAPES[Math.floor(rand() * SHAPES.length) % SHAPES.length];
  return {
    x,
    y,
    vx,
    vy,
    rot: rand() * Math.PI * 2,
    spin: (rand() - 0.5) * 14,
    flip: rand() * Math.PI * 2,
    flipSpeed: 4 + rand() * 9,
    sway: rand() * Math.PI * 2,
    swayAmp: 18 + rand() * 40,
    size: shape === 'dot' ? 4 + rand() * 3 : shape === 'curl' ? 12 + rand() * 8 : 7 + rand() * 6,
    shape,
    color: palette[Math.floor(rand() * palette.length) % palette.length],
    age: 0,
    life: 4.5 + rand() * 2.5,
  };
}

const GRAVITY = 1250; // px/s²
const FALL = 210; // the speed paper settles at, px/s

/**
 * Move a piece on by `dt` seconds: gravity, air drag that is strong on the way up and lets paper settle at a slow fall,
 * a flutter from side to side and the spin. Returns the same object.
 */
export function stepPiece(p: Piece, dt: number): Piece {
  const t = Math.min(0.05, Math.max(0, dt));
  if (p.still) {
    p.age += t;
    return p;
  }
  const drag = Math.exp(-2.6 * t);
  p.vx *= drag;
  p.vy = p.vy * drag + GRAVITY * t;
  if (p.vy > FALL) p.vy = FALL + (p.vy - FALL) * Math.exp(-6 * t);
  p.sway += t * 3.2;
  p.x += (p.vx + Math.cos(p.sway) * p.swayAmp * (p.vy > 0 ? 1 : 0.2)) * t;
  p.y += p.vy * t;
  p.rot += p.spin * t;
  p.flip += p.flipSpeed * t;
  p.age += t;
  return p;
}

/** Opacity over a piece's life: full, then a fade over its last 0.6 s. */
export function pieceAlpha(p: Piece): number {
  const left = p.life - p.age;
  return left >= 0.6 ? 1 : Math.max(0, left / 0.6);
}

/** Whether a piece is gone: past its life, or below the bottom edge. */
export function pieceDone(p: Piece, height: number): boolean {
  return p.age >= p.life || p.y > height + 40;
}
