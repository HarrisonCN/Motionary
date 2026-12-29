import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import * as widgets from '../src/components/widgets';
import {
  quietBreathMode, breathDepthOf, quietBreathAt, pageBreath, quietSeeded, waxAfter, flameLean, lavaInit, lavaStep,
  parseBreathPattern, guideAt, ecgAt, beatMs, heartAlarm, soilAfter, soilWord, leafDroop, parseChimes, chimeStep,
  crossedTubes, parseLight, lightOn, lightWords, TEAS, teaTemp, steamLevel, steepShade, sipWord, parseClockTime,
  clockAngles, strikeCount, pendulumAngle, fishStep, SYNODIC, moonAge, moonLit, moonPhaseName, nextMoon, moonShadePath,
  spinDecay, rpmOf, flickSpeed, angleFrom, QUIET_BREATH, quietBreathCurve, quietBreathPhase, quietAlignDelay,
  type Fish, type LavaBlob,
} from '../src/components/widgets/quiet-kit-34';
import { getBreath, breathCurve, breathPhase, alignDelay, BREATH_DEFAULTS } from '../src/runtime/breath';
import { registry } from '../src/runtime/registry';
import { components as cat } from '../showcase/catalog/quiet-room.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['candle', 'lava-lamp', 'breath-guide', 'heart-monitor', 'houseplant', 'wind-chime', 'lighthouse', 'tea-cup', 'pendulum-clock', 'aquarium', 'moon-phase', 'pinwheel'];

const mount = <T extends HTMLElement>(html: string): T => {
  const box = document.createElement('div');
  box.innerHTML = html;
  document.body.append(box);
  return box.firstElementChild as T;
};
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const keyUp = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true }));
const pointer = (type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, button: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};
// a click with no pointer behind it (Enter or Space on a button, a screen reader or a script): detail 0
const tap = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
// a click that follows a real press: detail 1
const press = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
const box = (el: Element, w: number, h: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: w, bottom: h, width: w, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
const read = (f: string) => readFileSync(f, 'utf8');
const fakeClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
const html = document.documentElement;
const flush = () => new Promise<void>((r) => queueMicrotask(r));
const fakeTicker = () => ({ add: () => () => {}, remove() {}, tick() {} }) as any;

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  const b = registry().slots.breath as { destroy?: () => void } | undefined;
  b?.destroy?.();
  delete registry().slots.breath;
  html.removeAttribute('data-mo-era');
  html.removeAttribute('data-mo-breath');
});

describe('17.34 quiet room helpers', () => {
  it('the copy of the breath maths gives the same numbers as motionary/runtime/breath', () => {
    // components may not import the runtime (docs/architecture.md), so quiet-kit-34 keeps its own copy
    expect(QUIET_BREATH.period).toBe(BREATH_DEFAULTS.period);
    expect(QUIET_BREATH.inhale).toBe(BREATH_DEFAULTS.inhale);
    expect(QUIET_BREATH.restDepth).toBe(BREATH_DEFAULTS.restDepth);
    for (let p = -0.5; p <= 1.5; p += 0.0625) {
      expect(quietBreathCurve(p)).toBeCloseTo(breathCurve(p), 12);
      expect(quietBreathCurve(p, 0.25)).toBeCloseTo(breathCurve(p, 0.25), 12);
    }
    for (const ms of [-7000, -1, 0, 1, 2200, 5499, 5500, 123456.7]) {
      expect(quietBreathPhase(ms)).toBeCloseTo(breathPhase(ms), 12);
      expect(quietBreathPhase(ms, 3000)).toBeCloseTo(breathPhase(ms, 3000), 12);
      expect(quietAlignDelay(ms)).toBeCloseTo(alignDelay(ms), 9);
      expect(quietAlignDelay(ms, 5500, 2)).toBeCloseTo(alignDelay(ms, 5500, 2), 9);
    }
  });
  it('the page breath: which rhythm a widget follows, its depth and its value', () => {
    // reduced motion always stands still; `own` always keeps its lap; a running page breath wins next
    expect(quietBreathMode('auto', true, '18', true)).toBe('still');
    expect(quietBreathMode('own', false, '18', true)).toBe('own');
    expect(quietBreathMode('auto', false, '17', true)).toBe('shared');
    expect(quietBreathMode('auto', false, '18')).toBe('era');
    expect(quietBreathMode('page', false, '17')).toBe('era');
    expect(quietBreathMode('', false, '17')).toBe('own');
    expect(quietBreathMode(undefined, false)).toBe('own');
    expect(['wake', 'rest', 'sleep', 'still', undefined].map(breathDepthOf)).toEqual([1, 0.5, 0, 0, 1]);
    expect(quietBreathAt('still', 123, 4000)).toEqual({ value: 0.5, depth: 0 });
    // its own lap is a plain sine: empty at 0, full at half a lap
    expect(quietBreathAt('own', 0, 4000)).toEqual({ value: 0, depth: 1 });
    expect(quietBreathAt('own', 2000, 4000)).toEqual({ value: 1, depth: 1 });
    // the 18 breath: 5.5 s, full at 40 %, on the page clock; resting halves the depth
    expect(quietBreathAt('era', 0, 4000, 'rest')).toEqual({ value: 0, depth: 0.5 });
    expect(quietBreathAt('era', 2200, 4000)).toEqual({ value: 1, depth: 1 });
    expect(quietBreathAt('era', 5500, 4000)).toEqual({ value: 0, depth: 1 });
    // `shared` with no page breath running falls back to the same curve
    expect(pageBreath()).toBeNull();
    expect(quietBreathAt('shared', 2200, 4000, 'sleep')).toEqual({ value: 1, depth: 0 });
  });

  it('the page breath is found once it runs, and let go with sync: false', () => {
    expect(pageBreath()).toBeNull();
    const b = getBreath({ ticker: fakeTicker(), now: () => 1000, reduced: false });
    expect(pageBreath()).toBe(b);
    b.configure({ sync: false });
    expect(pageBreath()).toBeNull();
    b.configure({ sync: true });
    expect(pageBreath()).toBe(b);
  });

  it('seeded randomness repeats', () => {
    const a = quietSeeded(3), b = quietSeeded(3), c = quietSeeded(4);
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(c()).not.toBe(xs[0]);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('candle: wax burns down at its rate, and a draft leans the flame away', () => {
    expect(waxAfter(1, 30 * 60000, 60)).toBe(0.5);
    expect(waxAfter(0.1, 30 * 60000, 60)).toBe(0);
    expect(waxAfter(0.8, -5, 60)).toBe(0.8);
    expect(flameLean(1)).toBe(-12);
    expect(flameLean(-5)).toBe(24);
    expect(flameLean(0)).toBe(0);
  });

  it('lava lamp: seeded blobs pool at the bottom, rise once warm, sink once cool, and settle when off', () => {
    expect(lavaInit(5, 7).length).toBe(5);
    expect(lavaInit(20).length).toBe(8);
    expect(lavaInit(0).length).toBe(1);
    expect(lavaInit(3, 1)).toEqual(lavaInit(3, 1));
    for (const b of lavaInit(8, 2)) expect(b.y).toBeGreaterThan(0.8);
    let on: LavaBlob[] = [{ x: 0.5, y: 0.9, r: 0.12, heat: 0, vy: 0 }];
    let ups = 0, downs = 0, prev = on[0].y, hottest = 0;
    for (let i = 0; i < 20000; i++) {
      on = lavaStep(on, 50, 1);
      const y = on[0].y;
      if (y < 0.5 && prev >= 0.5) ups++;
      if (y > 0.5 && prev <= 0.5) downs++;
      prev = y;
      hottest = Math.max(hottest, on[0].heat);
    }
    // it keeps going round: up warm, down cool
    expect(ups).toBeGreaterThan(5);
    expect(downs).toBeGreaterThan(5);
    expect(hottest).toBeGreaterThan(0.6);
    let off: LavaBlob[] = [{ x: 0.5, y: 0.9, r: 0.12, heat: 0, vy: 0 }];
    for (let i = 0; i < 2000; i++) off = lavaStep(off, 50, 0);
    expect(off[0].heat).toBe(0);
    expect(off[0].y).toBeGreaterThan(0.85);
  });

  it('breath guide: patterns, and where a breath is at a time', () => {
    expect(parseBreathPattern('box')).toEqual([4, 4, 4, 4]);
    expect(parseBreathPattern('478')).toEqual([4, 7, 8, 0]);
    expect(parseBreathPattern('CALM')).toEqual([5.5, 0, 5.5, 0]);
    expect(parseBreathPattern('4 6')).toEqual([4, 0, 6, 0]);
    expect(parseBreathPattern('3,2,5')).toEqual([3, 2, 5, 0]);
    expect(parseBreathPattern('0 30 0 25')).toEqual([1, 20, 1, 20]);
    expect(parseBreathPattern('4-7-8')).toEqual([4, 7, 8, 0]);
    expect(parseBreathPattern('x')).toEqual([4, 4, 4, 4]);
    const box = [4, 4, 4, 4];
    expect(guideAt(0, box, 4)).toEqual({ round: 1, phase: 'in', left: 4, progress: 0, size: 0 });
    expect(guideAt(1000, box, 4)).toEqual({ round: 1, phase: 'in', left: 3, progress: 0.25, size: 0.15 });
    expect(guideAt(4000, box, 4)).toEqual({ round: 1, phase: 'hold', left: 4, progress: 0, size: 1 });
    expect(guideAt(8000, box, 4)).toMatchObject({ phase: 'out', size: 1 });
    expect(guideAt(10000, box, 4)).toMatchObject({ phase: 'out', left: 2, size: 0.5 });
    expect(guideAt(12500, box, 4)).toMatchObject({ round: 1, phase: 'rest', left: 4, size: 0 });
    expect(guideAt(16000, box, 4)).toMatchObject({ round: 2, phase: 'in' });
    expect(guideAt(64000, box, 4)).toEqual({ round: 4, phase: 'done', left: 0, progress: 1, size: 0 });
    // a phase of 0 s is skipped
    expect(guideAt(4000, [4, 0, 6, 0], 1)).toMatchObject({ phase: 'out', left: 6 });
  });

  it('heart monitor: one beat of trace, the beat period and the alarm', () => {
    expect(ecgAt(0.25)).toBe(1);
    expect(ecgAt(1.25)).toBe(1);
    expect(ecgAt(0.6)).toBe(0);
    expect(ecgAt(0.12)).toBeGreaterThan(0.1); // the P wave
    expect(ecgAt(0.46)).toBeGreaterThan(0.25); // the T wave
    expect(ecgAt(0.28)).toBeLessThan(0); // the S dip
    expect([beatMs(60), beatMs(120), beatMs(0), beatMs(500)]).toEqual([1000, 500, 3000, 240]);
    expect([heartAlarm(45), heartAlarm(72), heartAlarm(130), heartAlarm(55, 60, 100)]).toEqual(['low', null, 'high', 'low']);
  });

  it('houseplant: soil dries over hours, overwatering drains first, and the words and droop follow', () => {
    const H = 3600000;
    expect(soilAfter(1, 36 * H)).toBe(0.5);
    expect(soilAfter(1, 100 * H)).toBe(0);
    expect(soilAfter(1.2, 3.6 * H)).toBe(1);
    expect(soilAfter(1.2, 7.2 * H)).toBe(0.95);
    expect(soilAfter(0.5, H, 72, 36)).toBe(0);
    expect([1.2, 0.9, 0.5, 0.2, 0.05].map(soilWord)).toEqual(['soggy', 'wet', 'moist', 'thirsty', 'dry']);
    expect([0.7, 0.35, 0.2, 0.05, 0].map(leafDroop)).toEqual([0, 0, 0.5, 1, 1]);
  });

  it('wind chime: notes, a swinging tube that settles, and the tubes a stroke crosses', () => {
    expect(parseChimes('C5 E5 G5')).toEqual([{ name: 'C5', freq: 523.25 }, { name: 'E5', freq: 659.26 }, { name: 'G5', freq: 783.99 }]);
    expect(parseChimes('C5 nope').map((n) => n.name)).toEqual(['C5', 'D5', 'E5', 'G5', 'A5']);
    expect(parseChimes('C4 D4 E4 F4 G4 A4 B4 C5 D5').length).toBe(8);
    let s = { angle: 20, vel: 0 };
    for (let i = 0; i < 600; i++) s = chimeStep(s, 16);
    expect(Math.abs(s.angle)).toBeLessThan(0.1);
    expect(chimeStep({ angle: 0, vel: 0 }, 16, 100)).toEqual({ angle: 0.03, vel: 1.6 });
    expect(chimeStep({ angle: 39, vel: 4000 }, 50).angle).toBe(40);
    expect(crossedTubes(0, 100, [10, 50, 90, 150])).toEqual([0, 1, 2]);
    expect(crossedTubes(100, 0, [10, 50, 90])).toEqual([2, 1, 0]);
    expect(crossedTubes(50, 50, [50])).toEqual([]);
  });

  it('lighthouse: chart codes, their light and dark, and the words for them', () => {
    const row = (code: string) => {
      const l = parseLight(code);
      return [l.code, l.steps.join(' '), lightWords(l)];
    };
    expect(row('Fl W 5s')).toEqual(['Fl W 5s', '1000 4000', 'Flashing, white, every 5 seconds']);
    expect(row('Fl(2) W 10s')).toEqual(['Fl(2) W 10s', '1000 1000 1000 7000', 'Group flashing (2), white, every 10 seconds']);
    expect(row('Oc(2) R 8s')).toEqual(['Oc(2) R 8s', '5000 1000 1000 1000', 'Group occulting (2), red, every 8 seconds']);
    expect(row('Iso G 4s')).toEqual(['Iso G 4s', '2000 2000', 'Isophase, green, every 4 seconds']);
    expect(row('LFl 10s')).toEqual(['LFl W 10s', '2000 8000', 'Long flashing, white, every 10 seconds']);
    expect(row('Q R')).toEqual(['Q R', '400 600', 'Quick flashing, red']);
    expect(row('VQ')).toEqual(['VQ W', '200 300', 'Very quick flashing, white']);
    expect(row('F')).toEqual(['F W', '1000 0', 'Fixed, white']);
    expect(row('fl(3)wr 15')).toEqual(['Fl(3) WR 15s', '1000 1000 1000 1000 1000 10000', 'Group flashing (3), white and red, every 15 seconds']);
    expect(row('nonsense')[0]).toBe('Fl W 5s');
    for (const code of ['Fl(2) W 10s', 'Oc(2) R 8s', 'Fl(3) W 12s', 'Iso G 4s']) {
      const l = parseLight(code);
      expect(l.steps.reduce((a, b) => a + b, 0), code).toBe(l.period);
    }
    const two = parseLight('Fl(2) W 10s');
    expect([0, 999, 1500, 2500, 3500, 9999, 10000].map((t) => lightOn(t, two))).toEqual([true, true, false, true, false, false, true]);
    const oc = parseLight('Oc R 6s');
    expect([0, 4500, 5500].map((t) => lightOn(t, oc))).toEqual([true, true, false]);
    expect([0, 123456].map((t) => lightOn(t, parseLight('F')))).toEqual([true, true]);
  });

  it('tea: brewing guide, Newton cooling, steam, steeping colour and a word for the sip', () => {
    expect(Object.keys(TEAS)).toEqual(['green', 'white', 'oolong', 'black', 'herbal']);
    expect([TEAS.green.temp, TEAS.green.steep, TEAS.black.temp, TEAS.black.steep]).toEqual([80, 120, 95, 240]);
    expect(teaTemp(90, 21, 0)).toBe(90);
    expect(teaTemp(90, 21, 10)).toBe(68.19);
    expect(teaTemp(90, 21, 1000)).toBe(21);
    expect(teaTemp(80, 20, 2)).toBe(75.61);
    expect([steamLevel(90), steamLevel(65), steamLevel(30)]).toEqual([1, 0.5, 0]);
    expect([steepShade(0, 120), steepShade(120, 120), steepShade(1e6, 120)]).toEqual([0, 0.95, 1]);
    expect([75, 65, 55, 40, 20].map(sipWord)).toEqual(['scalding', 'hot', 'just right', 'warm', 'cold']);
  });

  it('pendulum clock: times, hands, strikes and the swing', () => {
    expect(parseClockTime('09:30')).toBe(34200000);
    expect(parseClockTime('23:59:59')).toBe(86399000);
    expect([parseClockTime('24:00'), parseClockTime('9'), parseClockTime('12:60')]).toEqual([null, null, null]);
    expect(clockAngles(3, 0, 0)).toEqual({ hour: 90, minute: 0, second: 0 });
    expect(clockAngles(15, 30, 30)).toEqual({ hour: 105, minute: 183, second: 180 });
    expect([strikeCount(15, 0), strikeCount(0, 0), strikeCount(12, 0), strikeCount(7, 30), strikeCount(7, 15)]).toEqual([3, 12, 12, 1, 0]);
    expect([pendulumAngle(0), pendulumAngle(500), pendulumAngle(1500), pendulumAngle(2000), pendulumAngle(250, 10)]).toEqual([0, 6, -6, 0, 7.07]);
  });

  it('aquarium: a fish leaves the glass, finds food and darts from a tap', () => {
    // pressed against the left glass and heading into it, it turns back into the water
    let f: Fish = { x: 0.03, y: 0.5, vx: -0.1, vy: 0, wander: Math.PI };
    for (let i = 0; i < 200; i++) f = fishStep(f, 16, () => 0.5);
    expect(f.x).toBeGreaterThan(0.1);
    // food draws it in
    const rnd = quietSeeded(1);
    f = { x: 0.2, y: 0.5, vx: 0, vy: 0, wander: 0 };
    let closest = 1;
    for (let i = 0; i < 400; i++) {
      f = fishStep(f, 16, rnd, { x: 0.6, y: 0.4 });
      closest = Math.min(closest, Math.hypot(f.x - 0.6, f.y - 0.4));
    }
    expect(closest).toBeLessThan(0.045);
    // a tap just left of it sends it right, fast
    f = fishStep({ x: 0.5, y: 0.5, vx: 0, vy: 0, wander: 0 }, 16, () => 0.5, null, { x: 0.45, y: 0.5 });
    expect(f.vx).toBeGreaterThan(0.03);
    // left alone for a while, every fish stays in the tank
    let school: Fish[] = Array.from({ length: 6 }, (_, i) => ({ x: 0.2 + i * 0.1, y: 0.5, vx: 0.05, vy: 0, wander: i }));
    const r2 = quietSeeded(2);
    for (let i = 0; i < 3000; i++) school = school.map((s) => fishStep(s, 16, r2));
    for (const s of school) {
      expect(s.x).toBeGreaterThanOrEqual(0.02);
      expect(s.x).toBeLessThanOrEqual(0.98);
      expect(s.y).toBeGreaterThanOrEqual(0.04);
      expect(s.y).toBeLessThanOrEqual(0.9);
    }
  });

  it('moon: age, lit share, phase names, the next quarters and the lit shape', () => {
    const NEW = Date.UTC(2000, 0, 6, 18, 14);
    expect(moonAge(NEW)).toBe(0);
    expect(moonAge(new Date(NEW + 14.765 * 86400000))).toBe(14.76);
    expect(moonAge(NEW + SYNODIC * 86400000 * 300)).toBe(0);
    expect([moonLit(0), moonLit(SYNODIC / 4), moonLit(SYNODIC / 2)]).toEqual([0, 0.5, 1]);
    expect([0, 3.7, 7.4, 11, 14.8, 18.5, 22.1, 25.8, 29.4].map(moonPhaseName)).toEqual([
      'New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent', 'New moon',
    ]);
    const dec10 = Date.UTC(2026, 11, 10);
    expect(moonAge(dec10)).toBe(0.55);
    expect(moonPhaseName(moonAge(dec10 + 7 * 86400000))).toBe('First quarter');
    // the next full and new moon after 10 December 2026 (the mean moon, within a day of the almanac)
    expect(new Date(nextMoon(dec10, 0.5)).toISOString().slice(0, 10)).toBe('2026-12-24');
    expect(new Date(nextMoon(dec10, 0)).toISOString().slice(0, 10)).toBe('2027-01-07');
    expect(nextMoon(NEW, 0)).toBe(Math.round(NEW + SYNODIC * 86400000));
    expect(nextMoon(NEW, 0.5)).toBeGreaterThan(NEW);
    // nothing lit at new moon; the bright limb is on the right while waxing and on the left while waning
    expect(moonShadePath(0)).toBe('');
    expect(moonShadePath(3.7)).toMatch(/^M0 -50 A50 50 0 0 1 0 50 A[\d.]+ 50 0 0 0 0 -50Z$/);
    expect(moonShadePath(11)).toMatch(/^M0 -50 A50 50 0 0 1 0 50 A[\d.]+ 50 0 0 1 0 -50Z$/);
    expect(moonShadePath(18.5)).toMatch(/^M0 -50 A50 50 0 0 0 0 50 A[\d.]+ 50 0 0 0 0 -50Z$/);
    expect(moonShadePath(25.8)).toMatch(/^M0 -50 A50 50 0 0 0 0 50 A[\d.]+ 50 0 0 1 0 -50Z$/);
  });

  it('pinwheel: air drag, turns a minute, a flick and the angle of a point', () => {
    expect(spinDecay(720, 200)).toBe(601.39);
    expect(spinDecay(720, 1000)).toBe(601.39); // a long gap counts as 200 ms
    expect(spinDecay(3, 16)).toBe(0);
    expect(spinDecay(-720, 100, 0)).toBe(-720);
    expect([rpmOf(360), rpmOf(-720), rpmOf(0)]).toEqual([60, 120, 0]);
    expect(flickSpeed([{ a: 0, t: 0 }, { a: 30, t: 50 }, { a: 60, t: 100 }])).toBe(600);
    expect(flickSpeed([{ a: 350, t: 0 }, { a: 10, t: 20 }])).toBe(1000);
    expect(flickSpeed([{ a: 0, t: 0 }])).toBe(0);
    expect(flickSpeed([{ a: 0, t: 0 }, { a: 0, t: 400 }, { a: 90, t: 500 }])).toBe(900);
    expect([angleFrom(0, 0, 0, -10), angleFrom(0, 0, 10, 0), angleFrom(0, 0, 0, 10), angleFrom(0, 0, -10, 0)]).toEqual([0, 90, 180, 270]);
  });

  it('exports the helpers from the widgets barrel', () => {
    for (const name of ['quietBreathMode', 'quietBreathAt', 'linkQuietBreath', 'waxAfter', 'lavaStep', 'guideAt', 'parseBreathPattern', 'ecgAt', 'heartBeatMs', 'heartAlarm', 'soilAfter', 'chimeStep', 'crossedTubes', 'parseLight', 'lightOn', 'lightWords', 'teaTemp', 'steepShade', 'clockAngles', 'strikeCount', 'clockPendulumAngle', 'fishStep', 'moonAge', 'moonLit', 'nextMoon', 'moonShadePath', 'spinDecay', 'flickSpeed'])
      expect(typeof (widgets as any)[name], name).toBe('function');
    expect((widgets as any).TEAS).toBe(TEAS);
    expect((widgets as any).SYNODIC).toBe(SYNODIC);
  });
});

describe('17.34 quiet room', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.34');
  });

  it('registers twelve widgets under 17.34 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.34']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/quiet-room.html');
    const doc = read('docs/quiet-room-17-34.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.34');
      expect(c.entry).toBe('widgets');
      // original work: no outside credit
      expect(c.inspiration).toBeUndefined();
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    // the page runs the shared breath and previews 18
    expect(page).toContain('<html lang="zh-CN" data-mo-era="18">');
    // the breath needs the runtime core: use(breath) before getBreath(), or the page script throws
    expect(page).toContain("import { use } from '../dist/runtime.js'");
    expect(page).toContain("import { breath as breathModule, getBreath } from '../dist/runtime/breath.js'");
    expect(page.indexOf('use(breathModule);')).toBeGreaterThan(0);
    expect(page.indexOf('use(breathModule);')).toBeLessThan(page.indexOf('getBreath();'));
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(page.match(/<output class="log"/g)?.length).toBe(12);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/quiet-room.html');
    const cl = read('CHANGELOG.md');
    expect(cl).toContain('## [17.34.0]');
    expect(cl).toContain('17.34 a quiet room');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-lighthouse');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.34')");
  });

  it('keeps the home Collections tabs newest first', () => {
    const since = (COLLECTIONS as any[]).map((c) => c.since.split('.').map(Number));
    for (let i = 1; i < since.length; i++) {
      const [a, b] = [since[i - 1], since[i]];
      expect(a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]), `${i}`).toBe(true);
    }
  });

  it('remounts every catalog example cleanly', () => {
    for (const c of cat as any[]) {
      const host = document.createElement('div');
      host.innerHTML = c.usage;
      document.body.append(host);
      const el = host.querySelector(`mo-${c.id}`) as HTMLElement;
      expect(el, c.id).toBeTruthy();
      const count = el.querySelectorAll('*').length;
      const text = el.textContent;
      el.remove();
      host.prepend(el);
      expect(el.querySelectorAll('*').length, c.id).toBe(count);
      expect(el.textContent, c.id).toBe(text);
      host.remove();
    }
  });

  it('links every widget to the page breath: its own lap on a 17 page, the 18 breath, the shared one, still when reduced', async () => {
    installComponentMocks({ reducedMotion: false });
    html.setAttribute('data-mo-era', '17'); // 18.0: a page without the attribute is in the 18 era
    const el = mount<any>('<mo-candle></mo-candle>');
    const own = mount<any>('<mo-tea-cup breath="own"></mo-tea-cup>');
    const root = el.querySelector('.usa-quiet') as HTMLElement;
    const ownRoot = own.querySelector('.usa-quiet') as HTMLElement;
    expect(root.dataset.breath).toBe('own');
    expect(root.style.getPropertyValue('--mo-breath-period')).toBe('3000ms');
    expect(root.style.getPropertyValue('--mo-breath-delay')).toBe('0ms');
    // a page switched to 18 breathes at 5.5 s
    html.setAttribute('data-mo-era', '18');
    await flush();
    expect(root.dataset.breath).toBe('era');
    expect(root.style.getPropertyValue('--mo-breath-period')).toBe('5500ms');
    expect(ownRoot.dataset.breath).toBe('own');
    // the page breath starts (it marks <html data-mo-breath>): every widget follows it
    const b = getBreath({ ticker: fakeTicker(), now: () => 1000, reduced: false });
    await flush();
    expect(html.hasAttribute('data-mo-breath')).toBe(true);
    expect(root.dataset.breath).toBe('shared');
    expect(root.style.getPropertyValue('--mo-breath-period')).toBe('5500ms');
    expect(ownRoot.dataset.breath).toBe('own');
    // sync: false hands them back their own laps once the page goes back to 17
    b.configure({ sync: false });
    html.setAttribute('data-mo-era', '17');
    await flush();
    expect(root.dataset.breath).toBe('own');
    // a widget that mounts with `breath="page"` takes the 18 breath on a 17 page
    const page = mount<any>('<mo-lighthouse breath="page"></mo-lighthouse>');
    expect((page.querySelector('.usa-quiet') as HTMLElement).dataset.breath).toBe('era');
    // reduced motion: still
    installComponentMocks({ reducedMotion: true });
    const still = mount<any>('<mo-pinwheel></mo-pinwheel>');
    expect((still.querySelector('.usa-quiet') as HTMLElement).dataset.breath).toBe('still');
  });

  it('candle lights, blows out, burns down and goes out by itself', () => {
    fakeClock();
    const el = mount<any>('<mo-candle burn="1" label="Candle"></mo-candle>');
    const lights = events(el, 'light');
    const outs = events(el, 'out');
    const stage = el.querySelector('button.usa-candle-stage') as HTMLButtonElement;
    const note = el.querySelector('.usa-quiet-note') as HTMLElement;
    expect(el.lit).toBe(true);
    expect(stage.getAttribute('aria-pressed')).toBe('true');
    expect(stage.getAttribute('aria-label')).toBe('Candle, lit. Blow out');
    press(stage);
    expect(outs).toEqual([{ reason: 'blown' }]);
    expect(el.lit).toBe(false);
    expect(stage.getAttribute('aria-label')).toBe('Candle, out. Light');
    // no smoke under reduced motion
    expect(el.querySelectorAll('.usa-candle-smoke').length).toBe(0);
    tap(stage);
    expect(lights).toEqual([{}]);
    vi.advanceTimersByTime(30000);
    expect(el.wax).toBeCloseTo(0.5, 5);
    expect(note.textContent).toBe('50% wax, about 1 min left');
    vi.advanceTimersByTime(31000);
    expect(outs).toEqual([{ reason: 'blown' }, { reason: 'burnt' }]);
    expect(el.wax).toBe(0);
    expect(note.textContent).toBe('Burnt down');
    el.light();
    expect(el.lit).toBe(false);
    expect(lights.length).toBe(1);
  });

  it('candle starts out with `out`, and a script lights and blows it out', () => {
    const el = mount<any>('<mo-candle out height="0.4"></mo-candle>');
    const outs = events(el, 'out');
    expect(el.lit).toBe(false);
    expect(el.wax).toBe(0.4);
    el.light();
    expect(el.lit).toBe(true);
    el.blowOut();
    expect(outs).toEqual([{ reason: 'blown' }]);
  });

  it('lava lamp switches, draws its blobs and has its own filter', () => {
    const el = mount<any>('<mo-lava-lamp label="Lamp"></mo-lava-lamp>');
    const other = mount<any>('<mo-lava-lamp blobs="3"></mo-lava-lamp>');
    const power = events(el, 'power');
    const btn = el.querySelector('button.usa-quiet-pill') as HTMLButtonElement;
    const note = el.querySelector('.usa-quiet-note') as HTMLElement;
    expect(el.on).toBe(true);
    expect(btn.textContent).toBe('Switch off');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Lamp: on');
    expect(note.textContent).toBe('Warming up');
    expect(el.querySelectorAll('.usa-lava-wax circle').length).toBe(5);
    expect(other.querySelectorAll('.usa-lava-wax circle').length).toBe(3);
    const ids = [el, other].map((x) => x.querySelector('filter')!.id);
    expect(ids[0]).not.toBe(ids[1]);
    expect(el.querySelector('.usa-lava-wax')!.getAttribute('filter')).toBe(`url(#${ids[0]})`);
    press(btn);
    expect(power).toEqual([{ on: false }]);
    expect(btn.textContent).toBe('Switch on');
    expect(note.textContent).toBe('Off');
    el.toggle();
    el.toggle(true);
    expect(power).toEqual([{ on: false }, { on: true }]);
  });

  it('lava lamp warms up and flows when motion is allowed', () => {
    installComponentMocks({ reducedMotion: false });
    fakeClock();
    const el = mount<any>('<mo-lava-lamp speed="20"></mo-lava-lamp>');
    const warm = events(el, 'warm');
    const before = [...el.querySelectorAll('.usa-lava-wax circle')].map((c: any) => c.getAttribute('cy'));
    vi.advanceTimersByTime(3000);
    expect(warm).toEqual([{}]);
    expect((el.querySelector('.usa-quiet-note') as HTMLElement).textContent).toBe('Flowing');
    const after = [...el.querySelectorAll('.usa-lava-wax circle')].map((c: any) => c.getAttribute('cy'));
    expect(after).not.toEqual(before);
  });

  it('breath guide runs a pattern round by round, by button, keyboard and script', () => {
    fakeClock();
    const el = mount<any>('<mo-breath-guide pattern="4 2 4" rounds="1" label="Guide"></mo-breath-guide>');
    const phases = events(el, 'phase');
    const done = events(el, 'done');
    const group = el.querySelector('.usa-guide') as HTMLElement;
    const radios = [...el.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    const go = [...el.querySelectorAll('button')].find((b) => !b.hasAttribute('role')) as HTMLButtonElement;
    const word = el.querySelector('.usa-guide-word') as HTMLElement;
    const count = el.querySelector('.usa-guide-count') as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Guide');
    expect(radios.map((r) => r.textContent)).toEqual(['Box 4·4·4·4', '4·7·8', 'Calm 5.5']);
    // a pattern of its own: no preset checked, the first one keeps the tab stop
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false']);
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    expect(el.pattern).toEqual([4, 2, 4, 0]);
    expect([word.textContent, count.textContent, go.textContent]).toEqual(['Ready', '4·2·4·0', 'Start']);
    press(go);
    expect(el.running).toBe(true);
    expect(go.textContent).toBe('Stop');
    expect(go.getAttribute('aria-pressed')).toBe('true');
    expect(phases).toEqual([{ phase: 'in', round: 1, seconds: 4 }]);
    expect(word.textContent).toBe('Breathe in');
    vi.advanceTimersByTime(4100);
    expect(phases.at(-1)).toEqual({ phase: 'hold', round: 1, seconds: 2 });
    vi.advanceTimersByTime(2000);
    expect(phases.at(-1)).toEqual({ phase: 'out', round: 1, seconds: 4 });
    vi.advanceTimersByTime(4000);
    expect(done).toEqual([{ rounds: 1 }]);
    expect(el.running).toBe(false);
    expect([word.textContent, count.textContent, go.textContent]).toEqual(['Done', '✓', 'Again']);
    // the keyboard moves through the presets and picks them
    key(radios[0], 'ArrowRight');
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(radios[1]);
    expect(el.pattern).toEqual([4, 7, 8, 0]);
    key(radios[1], 'ArrowLeft');
    key(radios[0], 'ArrowLeft');
    expect(radios[2].getAttribute('aria-checked')).toBe('true');
    // start and stop from a script
    el.start();
    expect(el.running).toBe(true);
    el.stop();
    expect(el.running).toBe(false);
    expect(word.textContent).toBe('Ready');
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Stopped');
  });

  it('heart monitor sets its rate by keys, buttons and script, and raises the alarm outside its limits', () => {
    const el = mount<any>('<mo-heart-monitor bpm="72" low="50" high="120" label="Pulse"></mo-heart-monitor>');
    const changes = events(el, 'change');
    const alarms = events(el, 'alarm');
    const rate = el.querySelector('[role="spinbutton"]') as HTMLElement;
    const [less, more] = [...el.querySelectorAll('.usa-heart-spin button')] as HTMLButtonElement[];
    const flagEl = el.querySelector('.usa-heart-flag') as HTMLElement;
    expect(rate.getAttribute('aria-label')).toBe('Pulse');
    expect(rate.getAttribute('aria-valuenow')).toBe('72');
    expect(rate.getAttribute('aria-valuetext')).toBe('72 beats a minute');
    expect(rate.tabIndex).toBe(0);
    expect([less.getAttribute('aria-label'), more.getAttribute('aria-label')]).toEqual(['Slower', 'Faster']);
    key(rate, 'ArrowUp');
    press(more);
    press(less);
    key(rate, 'PageDown');
    expect(changes.map((c) => c.bpm)).toEqual([73, 74, 73, 63]);
    expect(alarms).toEqual([]);
    key(rate, 'Home');
    expect(el.bpm).toBe(20);
    expect(alarms).toEqual([{ state: 'low', bpm: 20 }]);
    expect(el.alarm).toBe('low');
    expect(flagEl.textContent).toBe('LOW');
    expect(el.querySelector('.usa-heart')!.hasAttribute('data-alarm')).toBe(true);
    expect(rate.getAttribute('aria-valuetext')).toBe('20 beats a minute, below the alarm limit');
    key(rate, 'End');
    expect(alarms.at(-1)).toEqual({ state: 'high', bpm: 250 });
    el.bpm = 80;
    expect(alarms.at(-1)).toEqual({ state: null, bpm: 80 });
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Heart rate back in range, 80');
    expect(flagEl.textContent).toBe('');
    el.bpm = 999;
    expect(el.bpm).toBe(250);
  });

  it('houseplant dries out, says when it is thirsty, and takes water', () => {
    fakeClock();
    const el = mount<any>('<mo-houseplant moisture="0.41" dry-hours="1" speed="60" name="Fern"></mo-houseplant>');
    const thirsty = events(el, 'thirsty');
    const waters = events(el, 'water');
    const meter = el.querySelector('[role="meter"]') as HTMLElement;
    const btn = el.querySelector('button.usa-quiet-pill') as HTMLButtonElement;
    const note = el.querySelector('.usa-quiet-note') as HTMLElement;
    const root = el.querySelector('.usa-plant') as HTMLElement;
    expect(meter.getAttribute('aria-label')).toBe('Fern soil moisture');
    expect(meter.getAttribute('aria-valuenow')).toBe('41');
    expect(btn.getAttribute('aria-label')).toBe('Water the fern');
    expect(note.textContent).toBe('Happy');
    expect(el.querySelectorAll('.usa-plant-leaf').length).toBe(7);
    // a full pot dries in a minute here (1/60 a second), so 0.41 drops below 0.35 between the third and fourth second
    vi.advanceTimersByTime(3000);
    expect(thirsty).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(thirsty.length).toBe(1);
    expect(thirsty[0].moisture).toBeCloseTo(0.3433, 3);
    expect(el.state).toBe('thirsty');
    expect(note.textContent).toBe('Thirsty');
    expect(root.hasAttribute('data-thirsty')).toBe(true);
    expect(Number(root.style.getPropertyValue('--droop'))).toBeGreaterThan(0);
    press(btn);
    expect(waters).toEqual([{ moisture: 0.69 }]);
    expect(note.textContent).toBe('Happy');
    expect(root.hasAttribute('data-thirsty')).toBe(false);
    el.water(0.5);
    expect(waters.at(-1).moisture).toBe(1.19);
    expect(root.hasAttribute('data-soggy')).toBe(true);
    expect(note.textContent).toBe('Soggy, let it drain');
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Fern watered, too much: soggy');
    // no drops fall under reduced motion
    expect(el.querySelectorAll('.usa-plant-drop').length).toBe(0);
  });

  it('wind chime rings by keyboard, script and a sweep of the pointer, and keeps one tab stop', () => {
    fakeClock();
    const el = mount<any>('<mo-wind-chime notes="C5 E5 G5" label="Chime"></mo-wind-chime>');
    const rings = events(el, 'ring');
    const stage = el.querySelector('[role="toolbar"]') as HTMLElement;
    const tubes = [...el.querySelectorAll('button.usa-chime-tube')] as HTMLButtonElement[];
    expect(stage.getAttribute('aria-label')).toBe('Chime');
    expect(tubes.map((t) => t.getAttribute('aria-label'))).toEqual(['C5', 'E5', 'G5']);
    expect(tubes.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    // lower notes hang longer
    const len = tubes.map((t) => parseInt(t.style.getPropertyValue('--len'), 10));
    expect(len[0]).toBe(150);
    expect(len[0]).toBeGreaterThan(len[1]);
    expect(len[1]).toBeGreaterThan(len[2]);
    tubes[0].focus();
    key(tubes[0], 'ArrowRight');
    expect(document.activeElement).toBe(tubes[1]);
    key(tubes[1], 'End');
    expect(document.activeElement).toBe(tubes[2]);
    expect(tubes.map((t) => t.tabIndex)).toEqual([-1, -1, 0]);
    // focus that arrives another way moves the tab stop too
    tubes[0].focus();
    expect(tubes.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    key(tubes[0], 'ArrowLeft');
    expect(document.activeElement).toBe(tubes[2]);
    tap(tubes[2]);
    expect(rings).toEqual([{ note: 'G5', index: 2, by: 'key' }]);
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('G5');
    el.ring(0);
    expect(rings.at(-1)).toEqual({ note: 'C5', index: 0, by: 'key' });
    // a tube that just rang does not ring again at once
    el.ring(0);
    expect(rings.length).toBe(2);
    vi.advanceTimersByTime(100);
    // a sweep left to right rings every tube it passes, in order
    box(stage, 300, 100);
    stage.dispatchEvent(pointer('pointermove', { clientX: 0 }));
    stage.dispatchEvent(pointer('pointermove', { clientX: 300 }));
    expect(rings.slice(2)).toEqual([
      { note: 'C5', index: 0, by: 'pointer' },
      { note: 'E5', index: 1, by: 'pointer' },
      { note: 'G5', index: 2, by: 'pointer' },
    ]);
  });

  it('lighthouse shows its light, flashes in its pattern and switches by preset, keyboard and script', () => {
    installComponentMocks({ reducedMotion: false });
    fakeClock();
    const el = mount<any>('<mo-lighthouse light="Fl(2) W 10s" label="Light"></mo-lighthouse>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-house') as HTMLElement;
    const stage = el.querySelector('[role="img"]') as HTMLElement;
    const radios = [...el.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    expect(el.light).toBe('Fl(2) W 10s');
    expect(el.querySelector('.usa-house-code')!.textContent).toBe('Fl(2) W 10s');
    expect(stage.getAttribute('aria-label')).toBe('Light: Group flashing (2), white, every 10 seconds');
    expect(radios.map((r) => r.textContent)).toEqual(['Fl W 5s', 'Fl(2) W 10s', 'Oc(2) R 8s', 'Iso G 4s', 'LFl W 10s', 'Q W']);
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false', 'false', 'false', 'false']);
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1, -1, -1, -1]);
    expect(radios[1].getAttribute('aria-label')).toBe('Fl(2) W 10s: Group flashing (2), white, every 10 seconds');
    // flash, dark, flash, a long dark
    expect(el.on).toBe(true);
    vi.advanceTimersByTime(1500);
    expect(el.on).toBe(false);
    expect(root.hasAttribute('data-on')).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(el.on).toBe(true);
    vi.advanceTimersByTime(2000);
    expect(el.on).toBe(false);
    key(radios[1], 'ArrowRight');
    expect(changes).toEqual([{ code: 'Oc(2) R 8s', words: 'Group occulting (2), red, every 8 seconds' }]);
    expect(document.activeElement).toBe(radios[2]);
    expect(root.style.getPropertyValue('--lamp')).toBe('#ff6a5a');
    // an occulting light is on most of the time, starting now
    expect(el.on).toBe(true);
    press(radios[3]);
    expect(el.light).toBe('Iso G 4s');
    el.light = 'q r';
    expect(el.light).toBe('Q R');
    expect(radios.every((r) => r.getAttribute('aria-checked') === 'false')).toBe(true);
    expect(radios[0].tabIndex).toBe(0);
    expect(changes.map((c) => c.code)).toEqual(['Oc(2) R 8s', 'Iso G 4s', 'Q R']);
    // the same light again is no change
    el.light = 'Q R';
    expect(changes.length).toBe(3);
  });

  it('lighthouse takes its own presets, or none', () => {
    const own = mount<any>('<mo-lighthouse light="F R" presets="F R|Q W"></mo-lighthouse>');
    expect([...own.querySelectorAll('[role="radio"]')].map((r) => r.textContent)).toEqual(['F R', 'Q W']);
    const none = mount<any>('<mo-lighthouse presets="none"></mo-lighthouse>');
    expect(none.querySelector('[role="radiogroup"]')).toBeNull();
    expect(none.light).toBe('Fl(2) W 10s');
  });

  it('tea cup pours, steeps, cools by the clock and is sipped', () => {
    fakeClock();
    const el = mount<any>('<mo-tea-cup tea="green" speed="60" room="20" label="Tea"></mo-tea-cup>');
    const pours = events(el, 'pour');
    const steeped = events(el, 'steeped');
    const sips = events(el, 'sip');
    const cools = events(el, 'cool');
    const radios = [...el.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    const [pourBtn, sipBtn] = [...el.querySelectorAll('.usa-quiet-row button:not([role])')] as HTMLButtonElement[];
    const temp = el.querySelector('.usa-tea-temp') as HTMLElement;
    const word = el.querySelector('.usa-tea-read .usa-quiet-note') as HTMLElement;
    expect(radios.map((r) => r.textContent)).toEqual(['Green', 'White', 'Oolong', 'Black', 'Herbal']);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[0].getAttribute('aria-label')).toBe('Green, 80 °C, 2 min');
    expect(el.tea).toBe('green');
    expect(word.textContent).toBe('Green: 80 °C, 2 min');
    expect(sipBtn.disabled).toBe(true);
    press(pourBtn);
    expect(pours).toEqual([{ tea: 'green', temp: 80 }]);
    expect(temp.textContent).toBe('80 °C');
    expect(pourBtn.textContent).toBe('Pour again');
    expect(sipBtn.disabled).toBe(false);
    expect(word.textContent).toBe('Steeping, 120 s');
    // at sixty times speed a minute passes each second: green steeps for two
    vi.advanceTimersByTime(2000);
    expect(steeped).toEqual([{ tea: 'green', seconds: 120 }]);
    press(sipBtn);
    expect(sips).toEqual([{ temp: 76, word: 'scalding', level: 0.8 }]);
    expect(el.level).toBe(0.8);
    // Newton's cooling in a 20 °C room: below 35 °C after about 36.5 minutes
    vi.advanceTimersByTime(34000);
    expect(cools).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(cools).toEqual([{ temp: 35 }]);
    expect(el.temp).toBeLessThan(35);
    expect(word.textContent).toBe('cold');
    for (let i = 0; i < 4; i++) el.sip();
    expect(el.level).toBe(0);
    expect(sips.at(-1).level).toBe(0);
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('All gone');
    expect(sipBtn.disabled).toBe(true);
    // a new tea starts a fresh cup
    el.pour();
    key(radios[0], 'ArrowRight');
    expect(el.tea).toBe('white');
    expect(el.level).toBe(0);
    expect(document.activeElement).toBe(radios[1]);
  });

  it('pendulum clock keeps time while wound, strikes the hour and the half, runs down and is wound again', () => {
    fakeClock();
    const el = mount<any>('<mo-pendulum-clock time="11:59:58" label="Clock"></mo-pendulum-clock>');
    const strikes = events(el, 'strike');
    const face = el.querySelector('.usa-pclock-face') as HTMLElement;
    const spring = el.querySelector('[role="meter"]') as HTMLElement;
    expect(el.time).toBe('11:59:58');
    expect(face.getAttribute('role')).toBe('img');
    expect(face.getAttribute('aria-label')).toBe('Clock, 11:59');
    expect(spring.getAttribute('aria-valuenow')).toBe('100');
    expect(el.running).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(el.time).toBe('12:00:01');
    expect(strikes).toEqual([{ count: 12, hour: 12, minute: 0 }]);
    expect(face.getAttribute('aria-label')).toBe('Clock, 12:00');
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Strikes 12');
    // the swing stands still under reduced motion
    expect((el.querySelector('.usa-pclock-rod') as HTMLElement).style.getPropertyValue('--swing')).toBe('0deg');
    el.set('07:29:59');
    expect(el.time).toBe('07:29:59');
    vi.advanceTimersByTime(1000);
    expect(strikes.at(-1)).toEqual({ count: 1, hour: 7, minute: 30 });
    el.set('nonsense');
    expect(el.time).toBe('07:30:00');
  });

  it('pendulum clock stops when the spring runs down', () => {
    fakeClock();
    const el = mount<any>('<mo-pendulum-clock time="10:00" run="1" wound="0.01"></mo-pendulum-clock>');
    const stops = events(el, 'stop');
    const winds = events(el, 'wind');
    const btn = el.querySelector('button.usa-quiet-pill') as HTMLButtonElement;
    const note = el.querySelector('.usa-quiet-note') as HTMLElement;
    expect(btn.getAttribute('aria-label')).toBe('Wind the clock');
    // a 1 minute spring at 1 % runs for 0.6 s
    vi.advanceTimersByTime(2000);
    expect(stops).toEqual([{}]);
    expect(el.running).toBe(false);
    expect(el.time).toBe('10:00:00');
    expect(note.textContent).toBe('Stopped, needs winding');
    vi.advanceTimersByTime(5000);
    expect(el.time).toBe('10:00:00');
    press(btn);
    expect(winds).toEqual([{ wound: 0.25 }]);
    expect(el.running).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(el.time).toBe('10:00:01');
    for (let i = 0; i < 4; i++) el.wind();
    expect(el.wound).toBe(1);
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Fully wound');
  });

  it('aquarium feeds, is tapped from a button, a script and a pointer, and its fish eat at once under reduced motion', () => {
    const el = mount<any>('<mo-aquarium fish="3" label="Tank"></mo-aquarium>');
    const feeds = events(el, 'feed');
    const eats = events(el, 'eat');
    const taps = events(el, 'tap');
    const tank = el.querySelector('[role="img"]') as HTMLElement;
    const [feedBtn, tapBtn] = [...el.querySelectorAll('button')] as HTMLButtonElement[];
    expect(tank.getAttribute('aria-label')).toBe('Tank with 3 fish');
    expect(el.querySelectorAll('.usa-aqua-fish').length).toBe(3);
    expect([feedBtn.textContent, tapBtn.textContent]).toEqual(['Feed', 'Tap the glass']);
    press(feedBtn);
    expect(feeds).toEqual([{ flakes: 6 }]);
    expect(eats.length).toBe(6);
    expect(eats.at(-1).left).toBe(0);
    expect(el.flakes).toBe(0);
    expect(el.querySelectorAll('.usa-aqua-flake').length).toBe(0);
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('All eaten');
    press(tapBtn);
    expect(taps).toEqual([{ x: 0.5, y: 0.5 }]);
    expect((el.querySelector('output') as HTMLElement).textContent).toBe('Tapped the glass');
    el.tap(0.25, 2);
    expect(taps.at(-1)).toEqual({ x: 0.25, y: 1 });
    box(tank, 400, 200);
    tank.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 50 }));
    expect(taps.at(-1)).toEqual({ x: 0.25, y: 0.25 });
    // no ripple under reduced motion
    expect(el.querySelectorAll('.usa-aqua-ripple').length).toBe(0);
  });

  it('aquarium fish swim and go for the food when motion is allowed', () => {
    installComponentMocks({ reducedMotion: false });
    fakeClock();
    const el = mount<any>('<mo-aquarium fish="4" seed="5"></mo-aquarium>');
    const eats = events(el, 'eat');
    const fishEl = el.querySelector('.usa-aqua-fish') as HTMLElement;
    const at0 = fishEl.style.getPropertyValue('--x');
    vi.advanceTimersByTime(1000);
    expect(fishEl.style.getPropertyValue('--x')).not.toBe(at0);
    el.feed(3);
    expect(el.flakes).toBe(3);
    expect(el.querySelectorAll('.usa-aqua-flake').length).toBe(3);
    vi.advanceTimersByTime(60000);
    expect(eats.length).toBeGreaterThan(0);
    expect(el.flakes).toBe(3 - eats.length);
  });

  it('moon shows a date, steps by day and week from the keyboard, drags by day and goes back home', () => {
    const el = mount<any>('<mo-moon-phase date="2026-12-10T00:00:00Z" locale="en-GB" label="Moon"></mo-moon-phase>');
    const changes = events(el, 'change');
    const disc = el.querySelector('[role="slider"]') as HTMLElement;
    const name = el.querySelector('.usa-moon-name') as HTMLElement;
    const dds = [...el.querySelectorAll('dd')].map((d) => d as HTMLElement);
    expect(disc.getAttribute('aria-label')).toBe('Moon');
    expect([disc.getAttribute('aria-valuemin'), disc.getAttribute('aria-valuemax'), disc.getAttribute('aria-valuenow')]).toEqual(['-3650', '3650', '0']);
    expect(el.age).toBe(0.55);
    expect(el.phase).toBe('New moon');
    expect(name.textContent).toBe('New moon');
    expect(dds[0].textContent).toBe('0%');
    expect(dds[1].textContent).toBe('0.6 days');
    expect(el.querySelector('.usa-moon-facts')!.textContent).toContain('Next full');
    expect((el.querySelector('.usa-moon .usa-quiet-note') as HTMLElement).textContent).toBe('Today');
    key(disc, 'PageUp');
    expect(changes).toEqual([{ date: '2026-12-17T00:00:00.000Z', age: 7.55, lit: 0.52, phase: 'First quarter' }]);
    expect(disc.getAttribute('aria-valuenow')).toBe('7');
    expect(name.textContent).toBe('First quarter');
    expect(dds[0].textContent).toBe('52%');
    expect(el.querySelector('.usa-moon-lit')!.getAttribute('d')).toMatch(/^M0 -50 A50 50 0 0 1 0 50/);
    key(disc, 'ArrowLeft');
    expect(changes.at(-1).date).toBe('2026-12-16T00:00:00.000Z');
    key(disc, 'Home');
    expect(changes.at(-1).date).toBe('2026-12-10T00:00:00.000Z');
    // eight pixels a day
    disc.dispatchEvent(pointer('pointerdown', { clientX: 100 }));
    disc.dispatchEvent(pointer('pointermove', { clientX: 180 }));
    disc.dispatchEvent(pointer('pointerup', { clientX: 180 }));
    expect(changes.at(-1).date).toBe('2026-12-20T00:00:00.000Z');
    disc.dispatchEvent(pointer('pointermove', { clientX: 400 }));
    expect(changes.at(-1).date).toBe('2026-12-20T00:00:00.000Z');
    // a script sets the date without an event
    const n = changes.length;
    el.date = new Date('2026-12-24T12:00:00Z');
    expect(changes.length).toBe(n);
    expect(el.phase).toBe('Full moon');
    expect(el.lit).toBeGreaterThan(0.95);
  });

  it('pinwheel spins from a script and settles at once under reduced motion', () => {
    const el = mount<any>('<mo-pinwheel blades="5" label="Pinwheel"></mo-pinwheel>');
    const spins = events(el, 'spin');
    const stops = events(el, 'stop');
    const wheel = el.querySelector('[role="button"]') as HTMLElement;
    const blow = el.querySelector('button.usa-quiet-pill') as HTMLButtonElement;
    expect(wheel.getAttribute('aria-label')).toBe('Pinwheel: hold Space to blow');
    expect(wheel.tabIndex).toBe(0);
    expect(blow.getAttribute('aria-label')).toBe('Blow on the pinwheel (hold)');
    expect(el.querySelectorAll('.usa-pin-spin path').length).toBe(10);
    el.spin(720);
    expect(spins).toEqual([{ rpm: 120 }]);
    expect(el.rpm).toBe(0);
    expect(stops).toEqual([{}]);
    expect((el.querySelector('.usa-pin-rpm') as HTMLElement).textContent).toBe('120 rpm');
  });

  it('pinwheel spins down on air drag, and the keyboard blows on it', () => {
    installComponentMocks({ reducedMotion: false });
    fakeClock();
    const el = mount<any>('<mo-pinwheel friction="2"></mo-pinwheel>');
    const spins = events(el, 'spin');
    const stops = events(el, 'stop');
    const wheel = el.querySelector('[role="button"]') as HTMLElement;
    const blow = el.querySelector('button.usa-quiet-pill') as HTMLButtonElement;
    el.spin(720);
    expect(spins).toEqual([{ rpm: 120 }]);
    vi.advanceTimersByTime(200);
    expect(el.rpm).toBeGreaterThan(0);
    expect(el.rpm).toBeLessThan(120);
    expect(el.angle).toBeGreaterThan(0);
    vi.advanceTimersByTime(10000);
    expect(el.rpm).toBe(0);
    expect(stops).toEqual([{}]);
    // hold Space: the wheel speeds up while the key is down
    key(wheel, ' ');
    expect(spins.length).toBe(2);
    vi.advanceTimersByTime(1000);
    const held = el.rpm;
    expect(held).toBeGreaterThan(100);
    keyUp(wheel, ' ');
    vi.advanceTimersByTime(200);
    expect(el.rpm).toBeLessThan(held);
    vi.advanceTimersByTime(10000);
    expect(stops.length).toBe(2);
    // Enter or Space on Blow (a click without a pointer) is one puff
    tap(blow);
    expect(spins.at(-1)).toEqual({ rpm: 60 });
  });
});
