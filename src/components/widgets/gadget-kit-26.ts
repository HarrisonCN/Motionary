/**
 * 17.26 helpers shared by the retro gadgets (rotary-dial, cassette-tape, polaroid-print, radio-tuner, nixie-tube,
 * metronome, label-maker, tape-measure). Pure functions with no DOM access, so they are easy to test. Original Motionary
 * designs after old household gadgets; nothing is taken from another library or site. Docs: docs/retro-gadgets-17-26.md,
 * demo showcase/retro-gadgets.html.
 */

const fin = (n: unknown, d: number): number => (typeof n === 'number' && Number.isFinite(n) ? n : d);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));
/** Rounds to two decimals; never returns -0, so a value at rest reads as plain 0. */
const r2 = (n: number): number => Math.round(n * 100) / 100 + 0;
const easeOut = (e: number): number => 1 - Math.pow(1 - clamp(e, 0, 1), 3);
const easeIn = (e: number): number => Math.pow(clamp(e, 0, 1), 2);

/* ---------------------------------------------------------------- rotary dial */

/** The digits round a rotary dial, in the order of its holes: 1 next to the finger stop, 0 farthest from it. */
export const DIAL_DIGITS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
/** Where the finger stop sits, in degrees clockwise from 3 o'clock (screen angles: y grows down). */
export const DIAL_STOP = 60;
/** How far the hole of the 1 is from the stop; each next hole is 30° farther round. */
export const DIAL_GAP = 35;

/** The screen angle (degrees, −180…180) of the hole for `digit` while the dial is at rest. */
export function dialHole(digit: number): number {
  const k = DIAL_DIGITS.indexOf(Math.round(fin(digit, 1)));
  const a = DIAL_STOP - DIAL_GAP - 30 * Math.max(0, k);
  return ((((a + 180) % 360) + 360) % 360) - 180;
}

/** How far (degrees, clockwise) the dial must turn to bring the hole of `digit` to the finger stop. */
export const dialTravel = (digit: number): number => DIAL_GAP + 30 * Math.max(0, DIAL_DIGITS.indexOf(Math.round(fin(digit, 1))));

/** The digit whose hole is nearest a pointer at screen angle `angle` (degrees), within `reach`°; −1 when none is. */
export function dialPick(angle: number, reach = 15): number {
  const a = fin(angle, 0);
  let best = -1;
  let gap = Math.max(0, fin(reach, 15));
  for (const d of DIAL_DIGITS) {
    const diff = Math.abs(((((a - dialHole(d)) % 360) + 540) % 360) - 180);
    if (diff <= gap) {
      gap = diff;
      best = d;
    }
  }
  return best;
}

/**
 * The dial's new turn (degrees, clockwise) when a pointer that grabbed the hole of `digit` moved from screen angle
 * `from` to `to`, starting from `prev`: the small step between the two angles is added, so it unwraps past ±180°,
 * and the dial never turns back past rest or on past the finger stop.
 */
export function dialTurn(prev: number, from: number, to: number, digit: number): number {
  const step = ((((fin(to, 0) - fin(from, 0)) % 360) + 540) % 360) - 180;
  return r2(clamp(fin(prev, 0) + step, 0, dialTravel(digit)));
}

/** A rotary dial runs back to rest at a steady speed, `speed`° per ms; how far it still is turned `t` ms in. */
export function dialReturn(t: number, from: number, speed = 0.32): { turn: number; done: boolean } {
  const turn = Math.max(0, fin(from, 0) - Math.max(0, fin(t, 0)) * Math.max(0.01, fin(speed, 0.32)));
  return { turn: r2(turn), done: turn <= 0 };
}

/**
 * The pulses a dial has sent while it ran back from the stop for `digit` to `turn`°: one per 30° of the way, so a 1
 * sends one, a 9 nine and a 0 ten (the line counts them to know the number).
 */
export function dialPulses(digit: number, turn: number): number {
  const d = Math.round(fin(digit, 1));
  const n = d === 0 ? 10 : clamp(d, 1, 9);
  const back = dialTravel(d) - clamp(fin(turn, 0), 0, dialTravel(d));
  return clamp(Math.floor((back - DIAL_GAP + 30) / 30), 0, n);
}

/** Groups a dialled number for reading: `0612345678` → `061 234 5678`; up to 3 digits stay as they are. */
export function dialGroups(value: string): string {
  const v = String(value ?? '').replace(/\D/g, '');
  if (v.length <= 3) return v;
  const head = v.slice(0, 3);
  const rest = v.slice(3);
  return rest.length <= 4 ? `${head} ${rest}` : `${head} ${rest.slice(0, rest.length - 4)} ${rest.slice(-4)}`;
}

/* ---------------------------------------------------------------- cassette tape */

/**
 * The radius of a reel holding `share` (0–1) of the tape, from a bare `hub` to a `full` reel. The tape's area grows
 * with the share, so the radius grows with its square root.
 */
export function reelRadius(share: number, hub = 12, full = 30): number {
  const h = Math.max(0, fin(hub, 12));
  const f = Math.max(h, fin(full, 30));
  return r2(Math.sqrt(h * h + (f * f - h * h) * clamp(fin(share, 0), 0, 1)));
}

/** How far (degrees) a reel of radius `r` px turns in `dt` ms while the tape runs past at `speed` px per second. */
export const reelSpin = (dt: number, r: number, speed = 40): number =>
  r2(((Math.max(0, fin(dt, 0)) / 1000) * fin(speed, 40) * 180) / (Math.PI * Math.max(1, fin(r, 1))));

/** `m:ss` for a time in seconds (whole seconds, rounded down). */
export function tapeClock(sec: number): string {
  const s = Math.floor(Math.max(0, fin(sec, 0)));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------------------------------------------------------- polaroid print */

/**
 * How far an instant print has come out of the camera `t` ms after the shutter (0 inside, 1 all the way out): a motor
 * pushes it in small steps, so it moves in a slightly juddering line, and it takes `dur` ms.
 */
export function ejectAt(t: number, dur = 1100): number {
  const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 1100)), 0, 1);
  if (e >= 1) return 1;
  const steps = 9;
  const stepped = (Math.floor(e * steps) + easeOut((e * steps) % 1)) / steps;
  return r2(clamp(stepped, 0, 1));
}

/**
 * How a print looks `p` (0–1) of the way through developing: at first a flat grey-green fog hides it, then the picture
 * comes up dark and cool, and the colour and warmth come last. `fog` is the cover's opacity, `sat` the saturation,
 * `bright` the brightness and `warm` a sepia share, for CSS filters.
 */
export function developLook(p: number): { fog: number; sat: number; bright: number; warm: number } {
  const e = clamp(fin(p, 0), 0, 1);
  const fog = r2(1 - easeOut(clamp(e / 0.55, 0, 1)));
  const sat = r2(0.15 + 0.85 * easeIn(clamp((e - 0.3) / 0.7, 0, 1)));
  const bright = r2(0.55 + 0.45 * easeOut(clamp((e - 0.1) / 0.6, 0, 1)));
  const warm = r2(0.35 * (1 - clamp((e - 0.6) / 0.4, 0, 1)));
  return { fog, sat, bright, warm };
}

/* ---------------------------------------------------------------- radio tuner */

export interface Station {
  freq: number;
  name: string;
}

/** Reads `88.1 Jazz|96.5 News|101.7`: a frequency, then a name (the frequency itself when none is given), sorted. */
export function parseStations(list: string | null | undefined): Station[] {
  return String(list ?? '')
    .split(/\||\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = /^(-?\d+(?:\.\d+)?)\s*(.*)$/.exec(s);
      return m ? { freq: Number(m[1]), name: m[2].trim() || m[1] } : null;
    })
    .filter((s): s is Station => !!s && Number.isFinite(s.freq))
    .sort((a, b) => a.freq - b.freq);
}

/**
 * How well a radio at `value` picks up the nearest station: 1 right on it, falling to 0 at `width` away. `station` is
 * that station's index (−1 when nothing is in reach).
 */
export function tunerSignal(value: number, stations: readonly Station[], width = 0.4): { strength: number; station: number } {
  const v = fin(value, 0);
  const w = Math.max(0.01, fin(width, 0.4));
  let strength = 0;
  let station = -1;
  stations.forEach((s, i) => {
    const k = 1 - Math.abs(v - s.freq) / w;
    if (k > strength) {
      strength = k;
      station = i;
    }
  });
  return { strength: r2(clamp(strength, 0, 1)), station };
}

/** Where a tuner let go at `value` settles: on a station within `reach`, otherwise where it was left. */
export function tunerSnap(value: number, stations: readonly Station[], reach = 0.25): number {
  const v = fin(value, 0);
  let best = v;
  let gap = Math.max(0, fin(reach, 0.25));
  for (const s of stations) {
    const d = Math.abs(v - s.freq);
    if (d <= gap) {
      gap = d;
      best = s.freq;
    }
  }
  return best;
}

/** The next station above `value` (`dir` 1) or below it (−1), round the ends; −1 when there are none. */
export function nextStation(value: number, stations: readonly Station[], dir = 1): number {
  if (!stations.length) return -1;
  const v = fin(value, 0);
  if (dir < 0) {
    for (let i = stations.length - 1; i >= 0; i--) if (stations[i].freq < v - 1e-6) return i;
    return stations.length - 1;
  }
  for (let i = 0; i < stations.length; i++) if (stations[i].freq > v + 1e-6) return i;
  return 0;
}

/* ---------------------------------------------------------------- nixie tube */

/** The cells of a nixie display: a digit `0`–`9` per tube, and `:` or `.` as small neon dots. Anything else is a blank tube. */
export function nixieCells(value: string | number | null | undefined): string[] {
  return [...String(value ?? '')].map((c) => (/[0-9:.]/.test(c) ? c : ' '));
}

/**
 * The digit a tube lights `t` ms after it was told to change from `from` to `to`: it runs through the cathodes in
 * between, counting up and going round at least `min` steps, faster than the eye can follow, and settles on `to` after
 * `dur` ms.
 */
export function nixieRoll(from: number, to: number, t: number, dur = 320, min = 6): number {
  const a = Math.round(clamp(fin(from, 0), 0, 9));
  const b = Math.round(clamp(fin(to, 0), 0, 9));
  const e = fin(t, 0) / Math.max(1, fin(dur, 320));
  if (e >= 1 || a === b) return b;
  let span = (b - a + 10) % 10;
  while (span < Math.max(0, fin(min, 6))) span += 10;
  return (a + Math.floor(clamp(e, 0, 1) * span)) % 10;
}

/** The time on a nixie clock: `HH:MM:SS`, or `HH:MM` without `seconds`; `hour12` counts 1–12. */
export function clockDigits(date: Date, seconds = true, hour12 = false): string {
  const d = date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date(0);
  let h = d.getHours();
  if (hour12) h = h % 12 || 12;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(h)}:${p(d.getMinutes())}${seconds ? `:${p(d.getSeconds())}` : ''}`;
}

/* ---------------------------------------------------------------- metronome */

/** The time between two beats at `bpm` beats a minute, in ms. */
export const beatMs = (bpm: number): number => r2(60000 / clamp(fin(bpm, 100), 1, 1000));

/**
 * The pendulum's angle `t` ms after it was started at `bpm`: it swings `amp`° out to each side, reaching an end on every
 * beat (one to the right, the next to the left), slowing at the ends and fastest through the middle.
 */
export const pendulumAngle = (t: number, bpm: number, amp = 28): number =>
  r2(Math.max(0, fin(amp, 28)) * Math.cos((Math.PI * Math.max(0, fin(t, 0))) / beatMs(bpm)));

/**
 * Where the sliding weight sits on the rod (0 bottom, 1 top) for `bpm` between `min` and `max`: higher is slower.
 * Kept to four places so that `bpmAt(weightAt(b))` gives back `b` on any whole-beat scale up to a few thousand steps.
 */
export function weightAt(bpm: number, min = 40, max = 208): number {
  const lo = fin(min, 40);
  const hi = Math.max(lo + 1, fin(max, 208));
  return Math.round((1 - (clamp(fin(bpm, lo), lo, hi) - lo) / (hi - lo)) * 1e4) / 1e4 + 0;
}

/** The tempo for a weight at `pos` (0 bottom, 1 top) on the rod: whole beats a minute between `min` and `max`. */
export function bpmAt(pos: number, min = 40, max = 208): number {
  const lo = fin(min, 40);
  const hi = Math.max(lo + 1, fin(max, 208));
  return Math.round(hi - clamp(fin(pos, 0), 0, 1) * (hi - lo));
}

/** The Italian name a metronome's scale gives `bpm`. */
export function tempoName(bpm: number): string {
  const b = fin(bpm, 100);
  if (b < 60) return 'Largo';
  if (b < 76) return 'Adagio';
  if (b < 108) return 'Andante';
  if (b < 120) return 'Moderato';
  if (b < 168) return 'Allegro';
  return 'Presto';
}

/** Beat `n` (0 first) counted in bars of `beats`: its place in the bar (1 first) and whether it is the bar's first, accented beat. */
export function beatIn(n: number, beats = 4): { beat: number; accent: boolean } {
  const b = Math.max(0, Math.round(fin(beats, 4)));
  const i = Math.max(0, Math.floor(fin(n, 0)));
  if (!b) return { beat: 1, accent: false };
  return { beat: (i % b) + 1, accent: i % b === 0 };
}

/* ---------------------------------------------------------------- label maker */

/** The text a label maker prints: one line, runs of spaces as one, cut to `max` characters (whole characters, emoji kept whole). */
export function labelText(text: string | null | undefined, max = 24): string {
  const chars = [...String(text ?? '').replace(/\s+/g, ' ').trim()];
  return chars.slice(0, Math.max(0, Math.floor(fin(max, 24)))).join('');
}

/**
 * How far a label of `n` letters has printed `t` ms in, at `per` ms a letter: `shown` letters are pressed, the letter
 * under the die is `press` (0–1) of the way through its squeeze, and `done` once every letter is out.
 */
export function labelFeed(t: number, n: number, per = 150): { shown: number; press: number; done: boolean } {
  const N = Math.max(0, Math.floor(fin(n, 0)));
  const P = Math.max(1, fin(per, 150));
  const k = Math.max(0, fin(t, 0)) / P;
  if (k >= N) return { shown: N, press: 0, done: true };
  const shown = Math.floor(k);
  const f = k - shown;
  return { shown, press: r2(f < 0.5 ? f * 2 : 2 - f * 2), done: false };
}

/** The cut label drops away from the cutter `t` ms after the snip: it falls `y` px, tilts `a`° and curls `curl` (0–1). */
export function labelCut(t: number, dur = 520): { y: number; a: number; curl: number; done: boolean } {
  const e = clamp(fin(t, 0) / Math.max(1, fin(dur, 520)), 0, 1);
  const k = easeOut(e);
  return { y: r2(18 * k), a: r2(-4 * Math.sin(e * Math.PI) + 3 * k), curl: r2(0.35 * Math.sin(e * Math.PI)), done: e >= 1 };
}

/* ---------------------------------------------------------------- tape measure */

/** The reading for a blade pulled `px` px out at `scale` px a unit: rounded to `step`, between 0 and `max`. */
export function tapeLength(px: number, scale = 6, max = 60, step = 0.5): number {
  const v = Math.max(0, fin(px, 0)) / Math.max(0.1, fin(scale, 6));
  const s = fin(step, 0.5);
  const snapped = s > 0 ? Math.round(v / s) * s : v;
  return r2(clamp(snapped, 0, Math.max(0, fin(max, 60))));
}

/**
 * A blade let go at `from` units winds back in: slow for a moment, then fast (`len`), until it is in; then the case
 * jolts as the hook hits it (`kick`, degrees, dying away). The longer the blade, the longer the wind.
 */
export function tapeRetract(t: number, from: number): { len: number; kick: number; done: boolean } {
  const F = Math.max(0, fin(from, 0));
  const ms = Math.max(0, fin(t, 0));
  if (F === 0) return { len: 0, kick: 0, done: true };
  const wind = Math.min(620, 160 + F * 6);
  if (ms < wind) return { len: r2(F * (1 - easeIn(ms / wind))), kick: 0, done: false };
  const k = ms - wind;
  if (k >= 360) return { len: 0, kick: 0, done: true };
  return { len: 0, kick: r2(-Math.min(9, 2 + F * 0.12) * Math.exp(-k / 90) * Math.cos(k / 28)), done: false };
}

/** The numbers printed along a blade of `max` units: every `every` units from `every` on. */
export function tapeMarks(max = 60, every = 10): number[] {
  const M = Math.max(0, fin(max, 60));
  const E = Math.max(1, fin(every, 10));
  const out: number[] = [];
  for (let v = E; v <= M + 1e-9; v += E) out.push(r2(v));
  return out;
}
