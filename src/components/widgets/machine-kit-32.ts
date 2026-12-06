/**
 * 17.32 helpers shared by the everyday-machine widgets (calculator, ticket-dispenser, scoreboard, stopwatch,
 * elevator-panel, vending-machine, traffic-light, thermostat, tic-tac-toe, peg-board, drum-pad, music-box). Pure
 * functions with no DOM access, so they are easy to test. Original Motionary designs after machines met every day;
 * nothing is taken from another library or site. Docs: docs/everyday-machines-17-32.md, demo
 * showcase/everyday-machines.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to `d` decimals; never returns -0. */
const round = (n: number, d = 2): number => Math.round(n * 10 ** d) / 10 ** d + 0;
const pad = (n: number, w: number): string => String(Math.max(0, Math.floor(n))).padStart(w, '0');

/* ---------------------------------------------------------------- calculator */

/** A pocket calculator's state: what the display shows, the stored left operand and operator, and whether the next
 *  digit starts a new number. `last` lets `=` repeat the last operation, as pocket calculators do. */
export interface CalcState {
  display: string;
  acc: number | null;
  op: string | null;
  fresh: boolean;
  error: boolean;
  last: { op: string; b: number } | null;
}

/** A fresh calculator showing 0. */
export const calcInit = (): CalcState => ({ display: '0', acc: null, op: null, fresh: true, error: false, last: null });

/** A number as a calculator shows it: at most 12 significant digits, no float noise (0.1 + 0.2 → `0.3`), exponent
 *  form for very large or very small numbers, `Error` for anything that is not finite. */
export function calcFormat(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e12 || a < 1e-9) return n.toExponential(6).replace(/\.?0+e/, 'e').replace('e+', 'e');
  return String(Number(n.toPrecision(12)) + 0);
}

const OPS: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '×': (a, b) => a * b,
  '÷': (a, b) => (b === 0 ? NaN : a / b),
};
/** The key a keyboard key stands for on the calculator (`*` → `×`, `/` → `÷`, `Enter` → `=`, `Escape` → `C`,
 *  `Backspace` → `⌫`), or `null`. */
export function calcKey(key: string): string | null {
  if (/^[0-9.]$/.test(key)) return key;
  if (key === ',') return '.';
  const map: Record<string, string> = { '+': '+', '-': '-', '*': '×', x: '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', Enter: '=', Escape: 'C', c: 'C', C: 'C', Delete: 'C', Backspace: '⌫', '⌫': '⌫', '%': '%', F9: '±', '±': '±' };
  return map[key] ?? null;
}

/** Presses one key on the calculator and returns the new state (the old one is not changed). Keys: `0`–`9`, `.`,
 *  `+ - × ÷`, `=`, `C` (clear), `⌫` (delete a digit), `±` (sign) and `%` (a hundredth). Operations run left to right,
 *  like a pocket calculator: 2 + 3 × 4 = 20. Division by zero shows Error until C or a digit. */
export function calcStep(s: CalcState, key: string): CalcState {
  const k = calcKey(key) ?? key;
  const n: CalcState = { ...s, last: s.last ? { ...s.last } : null };
  if (k === 'C') return calcInit();
  if (s.error) {
    if (/^[0-9.]$/.test(k)) return calcStep(calcInit(), k);
    return s;
  }
  const fail = (): CalcState => ({ ...calcInit(), display: 'Error', error: true });
  if (/^[0-9.]$/.test(k)) {
    if (n.fresh) {
      n.display = k === '.' ? '0.' : k;
      n.fresh = false;
    } else if (k === '.') {
      if (!n.display.includes('.')) n.display += '.';
    } else if (n.display === '0') n.display = k;
    else if (n.display === '-0') n.display = '-' + k;
    else if (n.display.replace(/[-.]/g, '').length < 12) n.display += k;
    return n;
  }
  if (k === '⌫') {
    if (n.fresh) return s;
    n.display = n.display.slice(0, -1);
    if (n.display === '' || n.display === '-') n.display = '0';
    return n;
  }
  if (k === '±') {
    n.display = n.display.startsWith('-') ? n.display.slice(1) : n.display === '0' ? '0' : '-' + n.display;
    return n;
  }
  if (k === '%') {
    n.display = calcFormat(Number(n.display) / 100);
    n.fresh = true;
    return n;
  }
  if (OPS[k]) {
    if (n.op && !n.fresh) {
      const r = OPS[n.op](n.acc ?? 0, Number(n.display));
      if (!Number.isFinite(r)) return fail();
      n.acc = Number(r.toPrecision(12));
      n.display = calcFormat(r);
    } else if (!n.op || n.acc === null) n.acc = Number(n.display);
    n.op = k;
    n.fresh = true;
    return n;
  }
  if (k === '=') {
    let a: number;
    let op: string;
    let b: number;
    if (n.op) {
      a = n.acc ?? 0;
      op = n.op;
      b = Number(n.display);
    } else if (n.last) {
      a = Number(n.display);
      op = n.last.op;
      b = n.last.b;
    } else return { ...n, fresh: true };
    const r = OPS[op](a, b);
    if (!Number.isFinite(r)) return fail();
    return { display: calcFormat(r), acc: null, op: null, fresh: true, error: false, last: { op, b } };
  }
  return s;
}

/** Presses a run of keys from a fresh calculator (`'12+7='` → `19`), for scripts and tests. */
export const calcRun = (keys: string): CalcState => [...keys].reduce(calcStep, calcInit());

/* ---------------------------------------------------------------- ticket dispenser */

/** A ticket number as printed: the prefix and the number padded to `digits` (`ticketLabel(7, 'A', 3)` → `A007`).
 *  Numbers wrap after the largest that fits, as the paper roll does (999 → 1). */
export function ticketLabel(n: number, prefix = '', digits = 3): string {
  const w = clamp(Math.round(fin(digits, 3)), 1, 6);
  const top = 10 ** w - 1;
  const v = Math.round(fin(n, 0));
  return prefix + pad(v <= 0 ? 0 : ((v - 1) % top) + 1, w);
}

/** How many people are ahead of ticket `mine` while `serving` is being served, and the wait in whole minutes at
 *  `perMinutes` minutes each. */
export function queueAhead(mine: number, serving: number, perMinutes = 2): { ahead: number; minutes: number } {
  const ahead = Math.max(0, Math.round(fin(mine, 0)) - Math.round(fin(serving, 0)) - 1);
  return { ahead, minutes: Math.ceil(ahead * Math.max(0, fin(perMinutes, 2))) };
}

/* ---------------------------------------------------------------- scoreboard */

/** The digits of a score for flip cards, padded to `width` (`scoreDigits(7, 2)` → `['0', '7']`); scores below 0
 *  read 0 and very large ones keep all their digits. */
export const scoreDigits = (n: number, width = 2): string[] => pad(Math.max(0, Math.round(fin(n, 0))), clamp(Math.round(fin(width, 2)), 1, 4)).split('');

/** The point buttons of a scoreboard from text such as `1 2 3`: whole numbers 1–99, in order, at most 4. */
export function parseScorePoints(text: unknown): number[] {
  const out = String(text ?? '')
    .split(/[\s,|]+/)
    .map((t) => Math.round(Number(t)))
    .filter((v) => Number.isFinite(v) && v >= 1 && v <= 99);
  return out.length ? [...new Set(out)].slice(0, 4) : [1];
}

/** Which side leads: `home`, `away` or `tie`. */
export const scoreLead = (home: number, away: number): 'home' | 'away' | 'tie' => (home > away ? 'home' : away > home ? 'away' : 'tie');

/* ---------------------------------------------------------------- stopwatch */

/** Elapsed time as a stopwatch face: `m:ss.cc` under an hour, `h:mm:ss.cc` after (centiseconds, rounded down). */
export function stopwatchFace(ms: number): string {
  const cs = Math.floor(Math.max(0, fin(ms, 0)) / 10);
  const h = Math.floor(cs / 360000);
  const m = Math.floor(cs / 6000) % 60;
  const s = Math.floor(cs / 100) % 60;
  const c = cs % 100;
  return (h ? `${h}:${pad(m, 2)}` : String(m)) + `:${pad(s, 2)}.${pad(c, 2)}`;
}

/** The fastest and slowest of a list of lap times (indexes), or -1 for both with fewer than two laps. */
export function lapMarks(laps: number[]): { best: number; worst: number } {
  if (laps.length < 2) return { best: -1, worst: -1 };
  let best = 0;
  let worst = 0;
  laps.forEach((t, i) => {
    if (t < laps[best]) best = i;
    if (t > laps[worst]) worst = i;
  });
  return { best, worst };
}

/* ---------------------------------------------------------------- elevator */

/** The floors of an elevator from text such as `B1 1 2 3 4` (lowest first; 2–16 labels of at most 3 characters). */
export function parseFloors(text: unknown): string[] {
  const out = String(text ?? '')
    .split(/[\s,|]+/)
    .map((t) => t.trim().slice(0, 3))
    .filter(Boolean);
  return out.length >= 2 ? [...new Set(out)].slice(0, 16) : ['1', '2', '3', '4', '5'];
}

/** Where an elevator at floor index `at`, moving in `dir` (1 up, -1 down, 0 idle), goes next among the requested
 *  floors: it keeps its direction while there are calls ahead, then turns round (the common "look" rule). An idle car
 *  goes to the nearest call, upward on a tie. `null` when nothing is requested. */
export function nextStop(at: number, dir: number, requests: Iterable<number>): { floor: number; dir: number } | null {
  const rs = [...new Set(requests)].filter((r) => Number.isInteger(r)).sort((a, b) => a - b);
  if (!rs.length) return null;
  if (rs.includes(at)) return { floor: at, dir };
  const up = rs.filter((r) => r > at);
  const down = rs.filter((r) => r < at).reverse();
  if (dir > 0 && up.length) return { floor: up[0], dir: 1 };
  if (dir < 0 && down.length) return { floor: down[0], dir: -1 };
  if (dir > 0) return { floor: down[0], dir: -1 };
  if (dir < 0) return { floor: up[0], dir: 1 };
  if (!down.length || (up.length && up[0] - at <= at - down[0])) return { floor: up[0], dir: 1 };
  return { floor: down[0], dir: -1 };
}

/* ---------------------------------------------------------------- vending machine */

/** One slot of a vending machine. */
export interface VendItem {
  code: string;
  name: string;
  price: number;
  stock: number;
}

/** The slots of a vending machine from text such as `Water:1.5|Cola:2:0` (name, price and an optional stock, 3 if
 *  left out), coded row by row as A1, A2, A3, B1… with `cols` slots to a row. At most 12 slots. */
export function parseItems(text: unknown, cols = 3): VendItem[] {
  const c = clamp(Math.round(fin(cols, 3)), 1, 6);
  return String(text ?? '')
    .split('|')
    .map((t) => t.split(':').map((p) => p.trim()))
    .filter((p) => p[0])
    .slice(0, 12)
    .map((p, i) => ({
      code: String.fromCharCode(65 + Math.floor(i / c)) + String((i % c) + 1),
      name: p[0].slice(0, 24),
      price: Math.max(0, round(Number(p[1]) || 0)),
      stock: p[2] === undefined || p[2] === '' ? 3 : clamp(Math.round(Number(p[2]) || 0), 0, 99),
    }));
}

/** Whether a slot can be sold with `credit` in the machine: `ok`, `short` (not enough money), `empty` (sold out). */
export const vendCheck = (credit: number, item: Pick<VendItem, 'price' | 'stock'>): 'ok' | 'short' | 'empty' =>
  item.stock <= 0 ? 'empty' : round(credit) + 1e-9 < item.price ? 'short' : 'ok';

/** The coins to give `amount` back with, largest first, from the coin values the machine takes; counted in cents so
 *  that 0.1 + 0.2 never goes wrong. What cannot be made from them is left out. */
export function changeCoins(amount: number, coins: number[]): number[] {
  let left = Math.round(Math.max(0, fin(amount, 0)) * 100);
  const cs = [...new Set(coins.map((c) => Math.round(fin(c, 0) * 100)).filter((c) => c > 0))].sort((a, b) => b - a);
  const out: number[] = [];
  for (const c of cs)
    while (left >= c && out.length < 50) {
      out.push(c / 100);
      left -= c;
    }
  return out;
}

/** A price or credit with two decimals and an optional currency sign before it (`money(2.5, '¥')` → `¥2.50`). */
export const money = (n: number, sign = ''): string => sign + round(Math.max(0, fin(n, 0))).toFixed(2);

/* ---------------------------------------------------------------- traffic light */

/** The seconds of the green, yellow and red (walk) phases from text such as `8 2 6` (each 1–120). */
export function parseTimes(text: unknown): [number, number, number] {
  const d: [number, number, number] = [8, 2, 6];
  String(text ?? '')
    .split(/[\s,|]+/)
    .slice(0, 3)
    .forEach((t, i) => {
      const v = Number(t);
      if (Number.isFinite(v) && v > 0) d[i] = clamp(round(v, 1), 1, 120);
    });
  return d;
}

/** Where a light cycling green → yellow → red is `ms` after green came on, with the seconds left in that phase
 *  (rounded up), for a light that keeps cycling. */
export function lightPhase(ms: number, times: [number, number, number]): { phase: 'green' | 'yellow' | 'red'; left: number } {
  const t = times.map((s) => s * 1000);
  const total = t[0] + t[1] + t[2];
  let x = ((Math.max(0, fin(ms, 0)) % total) + total) % total;
  const names = ['green', 'yellow', 'red'] as const;
  for (let i = 0; i < 3; i++) {
    if (x < t[i]) return { phase: names[i], left: Math.ceil((t[i] - x) / 1000) };
    x -= t[i];
  }
  return { phase: 'green', left: Math.ceil(t[0] / 1000) };
}

/* ---------------------------------------------------------------- thermostat */

/** The angle on a thermostat dial, in degrees clockwise from straight down, of `value` between `min` and `max` on a
 *  dial that sweeps 270°: `min` at 45°, `max` at 315°. */
export const thermoAngle = (value: number, min: number, max: number): number =>
  round(45 + (max > min ? clamp((fin(value, min) - min) / (max - min), 0, 1) : 0) * 270);

/** The dial value under a pointer at (`dx`, `dy`) from the dial's centre (screen coordinates, y down), snapped to
 *  `step`; the dead zone at the bottom goes to the nearer end. */
export function thermoValue(dx: number, dy: number, min: number, max: number, step = 0.5): number {
  // angle clockwise from straight down
  let a = (Math.atan2(-fin(dx, 0), fin(dy, 1)) * 180) / Math.PI;
  if (a < 0) a += 360;
  // the gap at the bottom: the left half belongs to the low end, the right half to the high end
  if (a < 45) a = 45;
  if (a > 315) a = 315;
  const raw = min + ((a - 45) / 270) * (max - min);
  const s = step > 0 ? step : 0.5;
  return round(clamp(Math.round(raw / s) * s, min, max), 2);
}

/** The room temperature `ms` later, moving toward `target` at `perMinute` degrees a minute and stopping on it. */
export function thermoDrift(current: number, target: number, ms: number, perMinute = 0.5): number {
  const c = fin(current, 20);
  const t = fin(target, c);
  const by = (Math.max(0, fin(ms, 0)) / 60000) * Math.max(0, fin(perMinute, 0.5));
  return round(c < t ? Math.min(t, c + by) : Math.max(t, c - by), 3);
}

/** What the thermostat is doing: `heat` below the target by more than `band`, `cool` above it, otherwise `idle`. */
export const thermoMode = (current: number, target: number, band = 0.3): 'heat' | 'cool' | 'idle' =>
  current < target - band ? 'heat' : current > target + band ? 'cool' : 'idle';

/** Celsius to the unit shown: `C` as is, `F` converted, one decimal. */
export const tempIn = (c: number, unit: string): number => round(unit === 'F' ? (fin(c, 0) * 9) / 5 + 32 : fin(c, 0), 1);

/* ---------------------------------------------------------------- tic-tac-toe */

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/** The winner of a tic-tac-toe board (nine cells of `x`, `o` or ``), with the winning line; `draw` when the board is
 *  full with no line, `null` while play goes on. */
export function tttWinner(board: string[]): { winner: 'x' | 'o' | 'draw'; line: number[] } | null {
  for (const l of LINES) {
    const v = board[l[0]];
    if ((v === 'x' || v === 'o') && v === board[l[1]] && v === board[l[2]]) return { winner: v, line: l.slice() };
  }
  return board.length === 9 && board.every((c) => c === 'x' || c === 'o') ? { winner: 'draw', line: [] } : null;
}

/** Whose turn it is on a board where `x` moves first. */
export const tttTurn = (board: string[]): 'x' | 'o' => (board.filter((c) => c === 'x').length > board.filter((c) => c === 'o').length ? 'o' : 'x');

/** The best cell for `player` by full minimax (it never loses), preferring the quickest win and the slowest loss;
 *  among equal cells the centre, then corners, then edges. -1 when the game is over. */
export function tttBest(board: string[], player: 'x' | 'o'): number {
  if (tttWinner(board)) return -1;
  const other = player === 'x' ? 'o' : 'x';
  const score = (b: string[], turn: 'x' | 'o', depth: number): number => {
    const w = tttWinner(b);
    if (w) return w.winner === 'draw' ? 0 : w.winner === player ? 10 - depth : depth - 10;
    let best = turn === player ? -Infinity : Infinity;
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = turn;
      const s = score(b, turn === 'x' ? 'o' : 'x', depth + 1);
      b[i] = '';
      best = turn === player ? Math.max(best, s) : Math.min(best, s);
    }
    return best;
  };
  const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  let best = -1;
  let bestScore = -Infinity;
  const b = board.slice(0, 9).map((c) => (c === 'x' || c === 'o' ? c : ''));
  for (const i of order) {
    if (b[i]) continue;
    b[i] = player;
    const s = score(b, other, 1);
    b[i] = '';
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  }
  return best;
}

/* ---------------------------------------------------------------- peg board */

/** A peg board as text: one line a row, `.` for an empty hole and `1`–`9` for a colour. */
export const pegEncode = (grid: number[], cols: number): string => {
  const rows: string[] = [];
  for (let i = 0; i < grid.length; i += cols) rows.push(grid.slice(i, i + cols).map((v) => (v > 0 ? String(v) : '.')).join(''));
  return rows.join('\n');
};

/** Reads a peg board written by `pegEncode` (also with `/` between rows) into `cols × rows` colour numbers, 0 for
 *  empty; colours above `colours` are dropped. */
export function pegDecode(text: unknown, cols: number, rows: number, colours = 9): number[] {
  const lines = String(text ?? '').split(/[\n/]/);
  const out: number[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const v = Number((lines[r] ?? '')[c]);
      out.push(Number.isInteger(v) && v >= 1 && v <= colours ? v : 0);
    }
  return out;
}

/** The holes on a straight line between two holes (both included), so a fast stroke leaves no gaps. */
export function pegLine(a: number, b: number, cols: number): number[] {
  let x0 = a % cols;
  let y0 = Math.floor(a / cols);
  const x1 = b % cols;
  const y1 = Math.floor(b / cols);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const out: number[] = [];
  for (let n = 0; n < 400; n++) {
    out.push(y0 * cols + x0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
  return out;
}

/* ---------------------------------------------------------------- drum pad */

/** The computer keys that play a 4 × 4 pad, row by row: 1 2 3 4 / Q W E R / A S D F / Z X C V. */
export const PAD_KEYS = ['1', '2', '3', '4', 'q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'];

/** The pad a computer key plays, or -1. */
export const padKey = (key: string): number => PAD_KEYS.indexOf(String(key).toLowerCase());

/** How a drum sound is made: a tone that falls from `freq` to `to` Hz, noise through a filter at `freq` Hz, or both,
 *  fading over `decay` seconds. Unknown names get a short tone pitched from the name. */
export function drumVoice(name: string): { tone: boolean; noise: boolean; freq: number; to: number; decay: number } {
  const n = String(name).toLowerCase();
  const table: Record<string, { tone: boolean; noise: boolean; freq: number; to: number; decay: number }> = {
    kick: { tone: true, noise: false, freq: 150, to: 45, decay: 0.45 },
    snare: { tone: true, noise: true, freq: 220, to: 180, decay: 0.22 },
    hat: { tone: false, noise: true, freq: 8000, to: 8000, decay: 0.06 },
    'open hat': { tone: false, noise: true, freq: 7000, to: 7000, decay: 0.32 },
    clap: { tone: false, noise: true, freq: 1500, to: 1500, decay: 0.18 },
    rim: { tone: true, noise: false, freq: 1700, to: 1600, decay: 0.05 },
    tom: { tone: true, noise: false, freq: 200, to: 120, decay: 0.3 },
    'low tom': { tone: true, noise: false, freq: 130, to: 80, decay: 0.38 },
    cowbell: { tone: true, noise: false, freq: 800, to: 790, decay: 0.25 },
    shaker: { tone: false, noise: true, freq: 5000, to: 5000, decay: 0.1 },
    crash: { tone: false, noise: true, freq: 6000, to: 6000, decay: 0.9 },
    clave: { tone: true, noise: false, freq: 2500, to: 2450, decay: 0.07 },
  };
  if (table[n]) return { ...table[n] };
  let h = 0;
  for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const f = 120 + (h % 880);
  return { tone: true, noise: false, freq: f, to: round(f * 0.7), decay: 0.2 };
}

/** The pad names from text such as `kick|snare|hat` (1–16 pads; the default kit when empty). */
export function parsePads(text: unknown): string[] {
  const out = String(text ?? '')
    .split('|')
    .map((t) => t.trim().slice(0, 16))
    .filter(Boolean)
    .slice(0, 16);
  return out.length ? out : ['kick', 'snare', 'hat', 'open hat', 'low tom', 'tom', 'clap', 'rim', 'cowbell', 'shaker', 'clave', 'crash'];
}

/* ---------------------------------------------------------------- music box */

/** The pins of a music box drum as text: one line per note from the highest down, `x` for a pin and `.` for none. */
export const pinsEncode = (pins: boolean[][]): string => pins.map((row) => row.map((p) => (p ? 'x' : '.')).join('')).join('\n');

/** Reads pins written by `pinsEncode` (also with `/` between rows) for `notes` rows and `steps` columns. */
export function pinsDecode(text: unknown, notes: number, steps: number): boolean[][] {
  const lines = String(text ?? '').split(/[\n/]/);
  return Array.from({ length: notes }, (_, r) => Array.from({ length: steps }, (_, c) => /[xX1#*]/.test((lines[r] ?? '')[c] ?? '')));
}

/** The milliseconds per step of a music box at `tempo` beats a minute, two steps to the beat (eighth notes). */
export const stepMs = (tempo: number): number => Math.round(30000 / clamp(fin(tempo, 120), 30, 300));

/** The notes whose pins sit at `step` (row indexes). */
export const pinsAt = (pins: boolean[][], step: number): number[] => pins.map((row, r) => (row[step] ? r : -1)).filter((r) => r >= 0);
