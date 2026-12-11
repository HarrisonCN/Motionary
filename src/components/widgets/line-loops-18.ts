/**
 * 18.0 line loops: 42 small looping line icons for `<mo-line-loop>` (and the stage glyphs of `<mo-agent-run>`), rebuilt
 * from "Loading states — 42 loops" shared by 观默 (@guanmo_ai) on X. Thin strokes in the ink colour, one accent dot each.
 * Every icon is drawn on a 48 × 48 view box from a few primitives; the motion is plain CSS (`line-loop-18.css`) on parts
 * marked `data-a`, so a page can hold dozens of them for free. Periods are divisions of the 18 page breath (5.5 s), and a
 * shared negative delay puts every loop on the same clock, so a wall of them moves together. Original drawings.
 */

/** Loop names, in the order of the original wall. */
export const LINE_LOOPS = /*#__PURE__*/ Object.freeze([
  'brewing', 'orbiting', 'connecting', 'rocking', 'waiting', 'rotating', 'twisting', 'typing', 'trailing', 'charging',
  'splicing', 'waxing', 'rising', 'turning', 'syncing', 'swinging', 'ticking', 'circling', 'boosting', 'beaming',
  'shining', 'downloading', 'bonding', 'playing', 'bouncing', 'flying', 'pulsing', 'unlocking', 'listening', 'reading',
  'spinning', 'rippling', 'searching', 'focusing', 'hovering', 'balancing', 'breathing', 'blooming', 'raining', 'sending',
  'scanning', 'sailing',
] as const);
export type LineLoopName = (typeof LINE_LOOPS)[number];

/** The caption shown under a loop: `Brewing`, `In flight` … */
const CAPTIONS: Partial<Record<LineLoopName, string>> = { flying: 'In flight', rocking: 'Rocking', bonding: 'Bonding', splicing: 'Splicing DNA', waxing: 'Waxing moon', rising: 'Rising sun', boosting: 'Boosting', beaming: 'Beaming' };

/** The name, normalised: lower case, a known loop or `fallback`. */
export function lineLoopName(v: unknown, fallback: LineLoopName = 'orbiting'): LineLoopName {
  const s = String(v ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  const alias: Record<string, LineLoopName> = { 'in-flight': 'flying', flight: 'flying', dna: 'splicing', moon: 'waxing', sun: 'rising', windmill: 'spinning', hourglass: 'waiting', cradle: 'rocking', disc: 'playing', lighthouse: 'beaming', gear: 'turning', clock: 'ticking' };
  if ((LINE_LOOPS as readonly string[]).includes(s)) return s as LineLoopName;
  return alias[s] ?? fallback;
}

/** The caption for a loop name. */
export function lineLoopCaption(name: LineLoopName): string {
  return CAPTIONS[name] ?? name.charAt(0).toUpperCase() + name.slice(1);
}

/* ---- tiny SVG writers: every number is in view-box units ---- */
const P = (d: string, x = ''): string => `<path d="${d}"${x}/>`;
const O = (cx: number, cy: number, r: number, x = ''): string => `<circle cx="${cx}" cy="${cy}" r="${r}"${x}/>`;
const DOT = (cx: number, cy: number, r = 2.6): string => `<circle class="a" cx="${cx}" cy="${cy}" r="${r}"/>`;
const L = (x1: number, y1: number, x2: number, y2: number, x = ''): string => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${x}/>`;
/** A moving part: `a` is the motion, `o` the pivot (view-box units), `d` a delay in seconds, `t` a period multiple. */
const G = (a: string, inner: string, o: [number, number] = [24, 24], d = 0, t = 1): string =>
  `<g data-a="${a}" style="--o:${o[0]}px ${o[1]}px${d ? `;--d:${d}s` : ''}${t !== 1 ? `;--k:${t}` : ''}">${inner}</g>`;
const DRAW = ' pathLength="1" data-draw=""';

const ICONS: Record<LineLoopName, string> = {
  brewing: P('M14 22h18v7a9 9 0 0 1-9 9a9 9 0 0 1-9-9z') + P('M32 25h2.5a3.5 3.5 0 0 1 0 7H31') + G('rise', P('M19.5 18c-2-3 2-4 0-7'), [20, 14]) + G('rise', P('M25.5 18c-2-3 2-4 0-7'), [26, 14], 0.45) + G('pulse', DOT(23, 30), [23, 30]),
  orbiting: O(24, 24, 5) + O(24, 24, 14, ' stroke-dasharray="2 3" opacity=".55"') + G('spin', DOT(24, 10), [24, 24]),
  connecting: O(11, 24, 4) + O(37, 24, 4) + L(15, 24, 33, 24, ' stroke-dasharray="2 3"') + G('slide', DOT(24, 24, 2.2), [24, 24]),
  rocking: P('M9 31a15 7 0 0 0 30 0') + G('swing', P('M14 30c0-7 4-12 10-12s10 5 10 12') + L(24, 18, 24, 12) + DOT(24, 25), [24, 31]),
  waiting: G('turn', P('M16 10h16M16 38h16') + P('M18 10c0 8 12 8 12 14s-12 6-12 14M30 10c0 8-12 8-12 14s12 6 12 14'), [24, 24], 0, 2) + G('fall', DOT(24, 22, 1.8), [24, 22]),
  rotating: O(24, 24, 13) + G('squash', P('M24 11a6 13 0 0 1 0 26a6 13 0 0 1 0-26'), [24, 24]) + L(11, 24, 37, 24, ' opacity=".5"') + G('spin', DOT(24, 11, 2.2), [24, 24], 0, 2),
  twisting: G('twist', P('M14 10c20 7-20 21 0 28') + P('M34 10c-20 7 20 21 0 28'), [24, 24]) + DOT(24, 24),
  typing: G('bob', O(15, 24, 2.6), [15, 24], 0) + G('bob', O(24, 24, 2.6), [24, 24], 0.18) + G('bob', DOT(33, 24), [33, 24], 0.36),
  trailing: G('spin', P('M24 11a13 13 0 1 1-12.4 9', ' opacity=".9"') + DOT(11.6, 20, 2.4), [24, 24]),
  charging: P('M10 17h25a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2zM37 21h3v6h-3') + G('fillx', P('M11 20h11v8H11z', ' class="a"'), [11, 24]) + P('M25 19l-3 5h4l-3 5'),
  splicing: G('slide', P('M8 18c5 0 5 12 10 12s5-12 10-12 5 12 10 12 5-12 10-12') + P('M8 30c5 0 5-12 10-12s5 12 10 12 5-12 10-12 5 12 10 12') + L(13, 20, 13, 28) + L(23, 20, 23, 28) + L(33, 20, 33, 28), [24, 24], 0, 2) + DOT(24, 24, 2.2),
  waxing: O(24, 24, 12) + G('squash', P('M24 12a12 12 0 0 1 0 24a6 12 0 0 1 0-24z', ' class="a" opacity=".9"'), [24, 24], 0, 2),
  rising: L(8, 32, 40, 32) + G('rise', P('M15 32a9 9 0 0 1 18 0', ' class="a" opacity=".95"'), [24, 32], 0, 2) + G('blink', L(24, 14, 24, 18) + L(13, 19, 15.5, 21.5) + L(35, 19, 32.5, 21.5), [24, 18]) + L(12, 37, 36, 37, ' opacity=".5"'),
  turning: G('spin', P('M24 13l2 0 1 3 3 1.5 3-1.5 1.5 1.5-1.5 3 1.5 3 3 1v2l-3 1-1.5 3 1.5 3-1.5 1.5-3-1.5-3 1.5-1 3h-2l-1-3-3-1.5-3 1.5-1.5-1.5 1.5-3-1.5-3-3-1v-2l3-1 1.5-3-1.5-3 1.5-1.5 3 1.5 3-1.5z') + O(24, 24, 4), [24, 24], 0, 2) + DOT(24, 24, 1.8),
  syncing: G('spin', P('M34 18a11 11 0 0 0-19-1') + P('M14 30a11 11 0 0 0 19 1') + P('M15 12v5h5') + P('M33 36v-5h-5'), [24, 24], 0, 2) + DOT(24, 24, 2.2),
  swinging: L(14, 10, 34, 10) + G('swing', L(24, 10, 24, 30) + DOT(24, 33, 3.4), [24, 10]),
  ticking: O(24, 24, 13) + G('tick', L(24, 24, 24, 15), [24, 24], 0, 2) + L(24, 24, 30, 24) + DOT(24, 24, 1.8),
  circling: O(24, 24, 12, ' opacity=".25"') + P('M24 12a12 12 0 1 1 0 24a12 12 0 1 1 0-24', DRAW) + G('spin', DOT(24, 12, 2.2), [24, 24]),
  boosting: G('filly', L(13, 34, 13, 24), [13, 34], 0) + G('filly', L(20, 34, 20, 18), [20, 34], 0.15) + G('filly', L(27, 34, 27, 14), [27, 34], 0.3) + G('filly', L(34, 34, 34, 20, ' class="as"'), [34, 34], 0.45) + L(9, 38, 39, 38, ' opacity=".5"'),
  beaming: P('M21 38l1.5-18h3L27 38zM19 38h10M20.5 20h7l-3.5-5z') + G('sweep', P('M27 17l13-5v10z', ' class="a" opacity=".55"') + P('M21 17L8 12v10z', ' class="a" opacity=".55"'), [24, 17]),
  shining: G('pulse', P('M24 10c1 8 6 13 14 14c-8 1-13 6-14 14c-1-8-6-13-14-14c8-1 13-6 14-14z'), [24, 24]) + G('blink', DOT(36, 12, 1.8), [36, 12], 0.3) + G('blink', O(12, 36, 1.4), [12, 36], 0.9),
  downloading: G('fall', P('M24 10v16M18 20l6 6 6-6'), [24, 18]) + P('M12 30v5a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2v-5') + DOT(24, 33, 1.8),
  bonding: G('spin', L(24, 24, 14, 15) + L(24, 24, 35, 18) + L(24, 24, 22, 37) + O(14, 15, 3.4) + O(35, 18, 3) + O(22, 37, 3.2) + DOT(24, 24, 3.4), [24, 24], 0, 2),
  playing: G('spin', O(24, 24, 13) + O(24, 24, 7, ' opacity=".5"') + P('M16 15a12 12 0 0 1 6-4', ' opacity=".7"') + DOT(24, 24, 3.2), [24, 24]),
  bouncing: G('bounce', DOT(24, 16, 4), [24, 16]) + G('shadow', P('M17 37h14'), [24, 37]),
  flying: G('bob', P('M10 25l26-9-6 18-6-7-8 2z') + L(24, 27, 30, 34), [24, 24]) + G('slide', L(8, 36, 16, 36, ' opacity=".45"') + L(30, 12, 38, 12, ' opacity=".45"'), [24, 24]) + DOT(36, 16, 1.8),
  pulsing: P('M7 25h9l3-7 5 15 4-12 3 4h10', DRAW) + DOT(41, 25, 2),
  unlocking: P('M15 23h18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V25a2 2 0 0 1 2-2z') + G('lift', P('M18 23v-5a6 6 0 0 1 12 0v5'), [30, 23]) + DOT(24, 30, 2.4),
  listening: [12, 18, 24, 30, 36].map((x, i) => G('wave', L(x, 19, x, 29, i === 2 ? ' class="as"' : ''), [x, 24], i * 0.14)).join(''),
  reading: P('M24 15c-4-3-9-3-13-2v21c4-1 9-1 13 2c4-3 9-3 13-2V13c-4-1-9-1-13 2zM24 15v21') + G('flip', P('M24 15c3-2 7-2.5 10-2v20c-3-.5-7 0-10 2z', ' class="pg"'), [24, 24]) + DOT(24, 38, 1.6),
  spinning: L(24, 24, 24, 40) + P('M18 40h12') + G('spin', P('M24 24l3-11-3-1-2 1zM24 24l11 3 1-3-1-2zM24 24l-3 11 3 1 2-1zM24 24l-11-3-1 3 1 2z'), [24, 24], 0, 2) + DOT(24, 24, 2),
  rippling: G('ripple', O(24, 24, 12), [24, 24], 0) + G('ripple', O(24, 24, 12), [24, 24], 0.7) + DOT(24, 24, 2.6),
  searching: G('wander', O(22, 22, 7) + L(27, 27, 33, 33) + DOT(22, 22, 1.8), [24, 24], 0, 2),
  focusing: G('pulse', P('M12 18v-6h6M30 12h6v6M36 30v6h-6M18 36h-6v-6'), [24, 24]) + DOT(24, 24, 2.6),
  hovering: G('bob', P('M13 22h22M17 22c0-4 3-7 7-7s7 3 7 7M10 26c4 2 24 2 28 0l-3-4H13z') + DOT(24, 18.5, 1.8), [24, 22]) + G('shadow', P('M18 37h12', ' opacity=".6"'), [24, 37]),
  balancing: L(24, 18, 24, 38) + P('M18 38h12') + G('see', L(10, 18, 38, 18) + P('M10 18l-3 7h6zM38 18l-3 7h6z') + DOT(24, 18, 2.2), [24, 18]),
  breathing: G('breath', O(24, 24, 9), [24, 24], 0, 4) + O(24, 24, 14, ' opacity=".3"') + DOT(24, 24, 2.4),
  blooming: G('bloom', P('M24 24c-3-5-3-10 0-13c3 3 3 8 0 13zM24 24c5-3 10-3 13 0c-3 3-8 3-13 0zM24 24c3 5 3 10 0 13c-3-3-3-8 0-13zM24 24c-5 3-10 3-13 0c3-3 8-3 13 0z'), [24, 24], 0, 2) + DOT(24, 24, 2.4),
  raining: P('M15 26a6 6 0 0 1 1-12a8 8 0 0 1 15 1a5.5 5.5 0 0 1 2 11z') + G('drop', L(17, 31, 16, 35), [17, 31], 0) + G('drop', L(24, 31, 23, 35, ' class="as"'), [24, 31], 0.3) + G('drop', L(31, 31, 30, 35), [31, 31], 0.6),
  sending: G('send', P('M9 24l30-12-9 28-6-11zM24 29l15-17'), [24, 24]) + DOT(12, 36, 1.6),
  scanning: P('M12 18v-6h6M30 12h6v6M36 30v6h-6M18 36h-6v-6') + G('scan', L(13, 24, 35, 24, ' class="as"'), [24, 24]),
  sailing: G('bob', P('M24 12v18M24 13l9 15h-9M15 30h18l-3 5H18z') + DOT(24, 12, 1.8), [24, 30]) + G('slide', P('M8 39c3-2 5-2 8 0s5 2 8 0 5-2 8 0 5 2 8 0', ' opacity=".55"'), [24, 39]),
};

/** The SVG markup of a loop (no outer `<svg>`). */
export function lineLoopMarkup(name: LineLoopName): string {
  return ICONS[name] ?? ICONS.orbiting;
}

/** The whole `<svg>` for a loop, sized by CSS. */
export function lineLoopSvg(name: LineLoopName): string {
  return `<svg class="usa-ll-svg" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${lineLoopMarkup(name)}</svg>`;
}

/** The page breath (ms) every loop period divides. */
export const LOOP_BREATH = 5500;
/** Base loop period: half a breath. `speed` 2 halves it again, 0.5 doubles it. */
export function loopPeriod(speed: unknown): number {
  const s = typeof speed === 'number' && Number.isFinite(speed) && speed > 0 ? Math.min(4, Math.max(0.25, speed)) : 1;
  return Math.round(LOOP_BREATH / 2 / s);
}
/** A negative delay (ms) that puts a loop on the shared page clock at `nowMs`. */
export function loopDelay(nowMs: number, period = LOOP_BREATH): number {
  const T = Math.max(1, period);
  const n = Number.isFinite(nowMs) ? nowMs : 0;
  const d = -(((n % T) + T) % T);
  return d === 0 ? 0 : Math.round(d);
}
