/**
 * 18.0 pixel status: 12 agent states for `<mo-pixel-status>`, rebuilt from "pixel agent status" shared by 观默
 * (@guanmo_ai) on X: a 7 × 7 pixel glyph that animates beside a shimmering word. Each state is a base bitmap and a
 * small rule that lights pixels frame by frame. Pure functions, no DOM. Original glyphs.
 */
export const PIXEL_STATES = /*#__PURE__*/ Object.freeze([
  'thinking', 'searching', 'reading', 'writing', 'coding', 'planning', 'browsing', 'analyzing', 'generating', 'reviewing', 'testing', 'done',
] as const);
export type PixelState = (typeof PIXEL_STATES)[number];

export function pixelState(v: unknown, fallback: PixelState = 'thinking'): PixelState {
  const s = String(v ?? '').trim().toLowerCase();
  const alias: Record<string, PixelState> = { think: 'thinking', search: 'searching', read: 'reading', write: 'writing', code: 'coding', plan: 'planning', browse: 'browsing', analyse: 'analyzing', analysing: 'analyzing', analyze: 'analyzing', generate: 'generating', review: 'reviewing', test: 'testing', complete: 'done', finished: 'done' };
  return (PIXEL_STATES as readonly string[]).includes(s) ? (s as PixelState) : alias[s] ?? fallback;
}

/** The default word for a state: `Thinking`, `Done`. */
export function pixelWord(s: PixelState): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const B = (rows: string[]): number[] => rows.join('').split('').map((c) => (c === '#' ? 1 : c === '+' ? 0.45 : 0));
const BASE: Record<PixelState, number[]> = {
  thinking: B(['..+++..', '.+...+.', '+.....+', '+.....+', '+.....+', '.+...+.', '..+++..']),
  searching: B(['.###...', '#...#..', '#...#..', '#...#..', '.###...', '....##.', '.....##']),
  reading: B(['#######', '#.....#', '#.+++.#', '#.....#', '#.+++.#', '#.....#', '#######']),
  writing: B(['.....##', '....###', '...###.', '..###..', '.###...', '##.....', '.......']),
  coding: B(['.......', '.#...#.', '#.....#', '#..#..#', '#.....#', '.#...#.', '.......']),
  planning: B(['##.....', '##.+++.', '.......', '##.+++.', '##.....', '.......', '##.+++.']),
  browsing: B(['..###..', '.#.#.#.', '#..#..#', '#######', '#..#..#', '.#.#.#.', '..###..']),
  analyzing: B(['.......', '.......', '.......', '.......', '.......', '.......', '#######']),
  generating: B(['...#...', '...#...', '..+#+..', '###.###', '..+#+..', '...#...', '...#...']),
  reviewing: B(['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......']),
  testing: B(['..###..', '...#...', '...#...', '..#.#..', '.#...#.', '#.....#', '#######']),
  done: B(['.......', '......#', '.....#.', '#...#..', '.#.#...', '..#....', '.......']),
};

/**
 * The 49 pixel levels (0…1) of `state` at frame `f` (frames tick 10 times a second). Row-major, top left first.
 */
export function pixelFrame(state: PixelState, f: number): number[] {
  const base = BASE[state] ?? BASE.thinking;
  const out = base.slice();
  const at = (x: number, y: number) => y * 7 + x;
  const n = Math.floor(Math.max(0, f));
  switch (state) {
    case 'thinking': {
      const ring = [[2, 0], [3, 0], [4, 0], [5, 1], [6, 2], [6, 3], [6, 4], [5, 5], [4, 6], [3, 6], [2, 6], [1, 5], [0, 4], [0, 3], [0, 2], [1, 1]];
      for (let k = 0; k < 3; k++) { const [x, y] = ring[(n + k * 5) % ring.length]; out[at(x, y)] = 1; }
      out[at(3, 3)] = 0.35 + 0.65 * Math.abs(Math.sin(n / 6));
      break;
    }
    case 'searching': {
      const p = [[1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [1, 2]][n % 8];
      out[at(p[0], p[1])] = 1;
      break;
    }
    case 'reading': {
      const line = (Math.floor(n / 4) % 2) * 2 + 2;
      for (let x = 2; x <= 4; x++) out[at(x, line)] = x - 2 <= n % 4 ? 1 : 0.45;
      break;
    }
    case 'writing': {
      for (let x = 0; x < 7; x++) out[at(x, 6)] = x <= n % 9 - 1 ? 0.8 : 0;
      break;
    }
    case 'coding': out[at(3, 3)] = n % 8 < 4 ? 1 : 0; break;
    case 'planning': {
      const done = Math.floor(n / 6) % 4;
      for (let r = 0; r < 3; r++) for (let x = 3; x <= 5; x++) out[at(x, [1, 3, 6][r])] = r < done ? 1 : 0.35;
      break;
    }
    case 'browsing': {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (out[at(x, y)] && x === (n % 7)) out[at(x, y)] = 0.35;
      break;
    }
    case 'analyzing': {
      for (let x = 0; x < 7; x++) {
        const h = 1 + Math.round(2.5 + 2.5 * Math.sin(n / 3 + x * 0.9));
        for (let y = 0; y < 6; y++) out[at(x, y)] = 5 - y < h && x % 2 === 0 ? 1 : 0;
      }
      break;
    }
    case 'generating': {
      const s = 0.4 + 0.6 * Math.abs(Math.sin(n / 5));
      for (let i = 0; i < 49; i++) out[i] *= s;
      out[at(3, 3)] = 1 - s * 0.6;
      break;
    }
    case 'reviewing': {
      const blink = n % 30 > 26;
      if (blink) for (let i = 0; i < 49; i++) out[i] = i >= 21 && i < 28 ? 1 : 0;
      else { out[at(3, 3)] = 0; out[at(2 + (Math.floor(n / 6) % 3), 3)] = 1; }
      break;
    }
    case 'testing': {
      const b = n % 6;
      out[at(3 + (b % 2 ? 1 : -1) * (b > 2 ? 1 : 0), 5 - Math.min(2, Math.floor(b / 2)))] = 1;
      for (let x = 1; x < 6; x++) out[at(x, 5)] = Math.max(out[at(x, 5)], 0.45);
      break;
    }
    case 'done': {
      const order = [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]];
      const k = Math.min(order.length, n);
      for (let i = 0; i < 49; i++) out[i] = 0;
      for (let i = 0; i < k; i++) out[at(order[i][0], order[i][1])] = 1;
      break;
    }
  }
  return out.map((v) => Math.max(0, Math.min(1, v)));
}
