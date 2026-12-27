import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  FIELD_SPRING, springStep, springSettled, normDeg, pointOf, POINT_WORDS, headingText, turnDelta, angleAt,
  BARO, baroWord, baroAngle, baroTrend, rainAfter, rainWord, beaufort, BEAUFORT_NAMES, cupRpm, spinToward, gustAt,
  sunShadow, clockText, heatAfter, addLog, fireWord, emberAfter, SKY, dayOfYear, siderealHours, upNow, parseStops,
  TRAIL, trailPoint, stopAt, lanternLight, levelKey, kiteHeight, reelStep, blurFor, isSharp, focusOf, posOf,
  fireflySpot, fireflyPhase, sliderKey,
} from '../src/components/widgets/field-kit-18';
import { REST_FEEL_ATTR, REST_FEEL_AMOUNT } from '../src/components/physics/rest-feel';
import { PRESS_FEEL_ATTR } from '../src/components/physics/press-feel';
import { PRESS_FEEL_SPRING } from '../src/components/physics/press-feel';
import { components as cat } from '../showcase/catalog/field-kit.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.6 "Field kit": twelve outdoor instruments built on the 18 feel from the start: the press sinks and lands on
// spring.alive, the parts that give off light breathe in light only (family `glow`, ±3 %), nothing moves at rest,
// `data-mo-era="17"` adds nothing and reduced motion keeps everything still.

const TAGS = ['compass', 'barometer', 'rain-gauge', 'anemometer', 'sundial', 'campfire', 'star-finder', 'trail-map', 'lantern', 'kite', 'binoculars', 'firefly-jar'];
const html = document.documentElement;
const read = (f: string) => readFileSync(f, 'utf8');
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const keyUp = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true }));
const pointer = (el: Element, type: string, x = 0, y = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
// a click with no pointer behind it (a screen reader or a script): detail 0
const tap = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
const press = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
const box = (el: Element, w: number, h: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: w, bottom: h, width: w, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
const q = <T extends Element = HTMLElement>(el: Element, sel: string) => el.querySelector(sel) as T;

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  html.removeAttribute('data-mo-era');
});

describe('18.6 field kit maths', () => {
  it('the follow spring is spring.alive and settles', () => {
    expect({ ...FIELD_SPRING }).toEqual({ ...PRESS_FEEL_SPRING });
    let x = 0, v = 0;
    for (let i = 0; i < 200; i++) [x, v] = springStep(x, v, 10, 16);
    expect(springSettled(x, v, 10, 0.01)).toBe(true);
    expect(x).toBeCloseTo(10, 2);
  });

  it('headings: points, words, the short way round and angles on a dial', () => {
    expect(normDeg(-10)).toBe(350);
    expect(normDeg(725)).toBe(5);
    expect(pointOf(44)).toBe(1);
    expect(pointOf(350)).toBe(0);
    expect(POINT_WORDS[pointOf(180)]).toBe('south');
    expect(headingText(7)).toBe('N 7°');
    expect(headingText(200)).toBe('S 200°');
    expect(turnDelta(350, 10)).toBe(20);
    expect(turnDelta(10, 350)).toBe(-20);
    expect(angleAt(50, 50, 50, 0)).toBe(0);
    expect(angleAt(50, 50, 100, 50)).toBe(90);
    expect(angleAt(50, 50, 0, 50)).toBe(270);
  });

  it('barometer: dial words, hand angle and trend', () => {
    expect(baroWord(960)).toBe('Stormy');
    expect(baroWord(990)).toBe('Rain');
    expect(baroWord(1013)).toBe('Change');
    expect(baroWord(1025)).toBe('Fair');
    expect(baroWord(1040)).toBe('Very dry');
    expect(baroAngle(BARO.min)).toBe(-135);
    expect(baroAngle(BARO.max)).toBe(135);
    expect(baroAngle(1000)).toBe(0);
    expect(baroTrend(1015, 1013)).toBe('rising');
    expect(baroTrend(1010, 1013)).toBe('falling');
    expect(baroTrend(1013.3, 1013)).toBe('steady');
    expect(baroTrend(1020, null)).toBe('steady');
  });

  it('rain gauge: fills up to its top and the rest runs over; words by the usual bands', () => {
    expect(rainAfter(10, 2.5, 50)).toEqual({ mm: 12.5, over: 0 });
    expect(rainAfter(49, 3, 50)).toEqual({ mm: 50, over: 2 });
    expect(rainWord(0)).toBe('Dry');
    expect(rainWord(1)).toBe('A light shower');
    expect(rainWord(5)).toBe('Moderate rain');
    expect(rainWord(20)).toBe('Heavy rain');
    expect(rainWord(40)).toBe('Very heavy rain');
  });

  it('anemometer: Beaufort forces, cup speed, inertia and a gust that dies away', () => {
    expect(beaufort(0)).toBe(0);
    expect(beaufort(3)).toBe(2);
    expect(beaufort(10)).toBe(5);
    expect(beaufort(40)).toBe(12);
    expect(BEAUFORT_NAMES).toHaveLength(13);
    expect(cupRpm(0)).toBe(0);
    expect(cupRpm(10)).toBeGreaterThan(cupRpm(5));
    expect(spinToward(0, 100, 0)).toBe(0);
    expect(spinToward(0, 100, 900)).toBeCloseTo(63.21, 1);
    expect(gustAt(0, 8)).toBe(8);
    expect(gustAt(1500, 8)).toBeLessThan(8);
    expect(gustAt(3000, 8)).toBe(0);
    expect(gustAt(-1, 8)).toBe(0);
  });

  it('sundial: noon is straight down the line and shortest, morning and afternoon mirror, night has no shadow', () => {
    const noon = sunShadow(12, 52)!;
    expect(noon.angle).toBe(0);
    const am = sunShadow(9, 52)!, pm = sunShadow(15, 52)!;
    expect(am.angle).toBe(-pm.angle);
    expect(pm.length).toBeGreaterThan(noon.length);
    // tan θ = sin φ · tan 45° at three hours from noon
    expect(pm.angle).toBeCloseTo((Math.atan(Math.sin((52 * Math.PI) / 180)) * 180) / Math.PI, 1);
    expect(sunShadow(19, 52)).toBeNull();
    expect(sunShadow(12, 0)!.length).toBe(0);
    expect(clockText(0)).toBe('00:00');
    expect(clockText(14 * 60 + 5)).toBe('14:05');
    expect(clockText(1440 + 30)).toBe('00:30');
  });

  it('campfire: burns down over its time, a log adds a third, embers cool in a minute', () => {
    expect(heatAfter(1, 5 * 60000, 10)).toBeCloseTo(0.5, 6);
    // no rounding: a second at a time adds up to the same as one long step
    let h = 1;
    for (let i = 0; i < 60; i++) h = heatAfter(h, 1000, 10);
    expect(h).toBeCloseTo(heatAfter(1, 60000, 10), 9);
    expect(addLog(0.5)).toBe(0.84);
    expect(addLog(0.9)).toBe(1);
    expect(fireWord(0.1, true)).toBe('Low');
    expect(fireWord(0.5, true)).toBe('Steady');
    expect(fireWord(0.9, true)).toBe('Roaring');
    expect(fireWord(0.9, false, 0.5)).toBe('Embers');
    expect(fireWord(0.9, false, 0)).toBe('Out');
    expect(emberAfter(1, 30000)).toBeCloseTo(0.5, 6);
  });

  it('star finder: day of year, sidereal time and what is up', () => {
    expect(SKY).toHaveLength(12);
    expect(dayOfYear(1, 1)).toBe(1);
    expect(dayOfYear(3, 1)).toBe(60);
    expect(dayOfYear(12, 31)).toBe(365);
    // about midnight sidereal at local midnight near 21 September, two hours more a month later
    expect(siderealHours(264, 0)).toBeCloseTo(24 - 0.03, 1);
    expect(siderealHours(dayOfYear(10, 21), 0)).toBeCloseTo(1.97, 1);
    // a January evening in Amsterdam: Orion and Taurus are up, Scorpius is not
    const jan = upNow(siderealHours(dayOfYear(1, 15), 22), 52).map((c) => c.name);
    expect(jan).toEqual(expect.arrayContaining(['Orion', 'Taurus']));
    expect(jan).not.toContain('Scorpius');
    const list = upNow(6, 52);
    for (let i = 1; i < list.length; i++) expect(list[i - 1].alt).toBeGreaterThanOrEqual(list[i].alt);
    // Cassiopeia never sets at 52° north
    for (let lst = 0; lst < 24; lst += 3) expect(upNow(lst, 52).map((c) => c.name)).toContain('Cassiopeia');
  });

  it('trail map: stops, points along the line by length', () => {
    expect(parseStops('A, B ,C')).toEqual(['A', 'B', 'C']);
    expect(parseStops('only')).toEqual(['Start', 'Bridge', 'Lake', 'Summit']);
    expect(parseStops('1,2,3,4,5,6,7,8,9,10,11')).toHaveLength(9);
    expect(trailPoint(0)).toEqual([...TRAIL[0]]);
    expect(trailPoint(1)).toEqual([...TRAIL[TRAIL.length - 1]]);
    expect(stopAt(0, 4)).toBe(0);
    expect(stopAt(3, 4)).toBe(1);
    expect(stopAt(0, 1)).toBe(0);
  });

  it('lantern, kite, binoculars and fireflies', () => {
    expect(lanternLight(0)).toEqual({ radius: 0, light: 0 });
    expect(lanternLight(100)).toEqual({ radius: 120, light: 1 });
    expect(lanternLight(25).radius).toBe(72);
    expect(levelKey(50, 'ArrowUp')).toBe(55);
    expect(levelKey(50, 'PageDown')).toBe(30);
    expect(levelKey(50, 'Home')).toBe(0);
    expect(levelKey(98, 'ArrowUp')).toBe(100);
    expect(levelKey(50, 'x')).toBeNull();
    expect(kiteHeight(100, 1)).toBe(0);
    expect(kiteHeight(100, 2)).toBe(34);
    expect(kiteHeight(100, 20)).toBe(87);
    expect(reelStep(0)).toBe(1);
    expect(reelStep(40)).toBe(5);
    expect(blurFor(40, 40)).toBe(0);
    expect(blurFor(2, 500)).toBe(12);
    expect(isSharp(40, 40)).toBe(true);
    expect(isSharp(10, 40)).toBe(false);
    expect(focusOf(0)).toBe(2);
    expect(focusOf(1)).toBe(500);
    for (const f of [2, 8, 40, 200]) expect(Math.abs(focusOf(posOf(f)) - f)).toBeLessThanOrEqual(Math.max(1, f * 0.02));
    expect(fireflySpot(3)).toEqual(fireflySpot(3));
    expect(fireflySpot(3)).not.toEqual(fireflySpot(4));
    for (let i = 0; i < 12; i++) {
      const [x, y] = fireflySpot(i);
      expect(x).toBeGreaterThanOrEqual(18);
      expect(x).toBeLessThanOrEqual(82);
      expect(y).toBeGreaterThanOrEqual(30);
      expect(y).toBeLessThanOrEqual(84);
      expect(fireflyPhase(i)).toBeGreaterThanOrEqual(0);
      expect(fireflyPhase(i)).toBeLessThan(1);
    }
    expect(sliderKey(10, 'End', 0, 50, 1, 5)).toBe(50);
  });

  it('the glow family stays inside rule 2: light only, ±3 %', () => {
    expect(REST_FEEL_AMOUNT.glow).toEqual({ light: 0.03 });
  });
});

describe('18.6 field kit widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.6');
  });

  it('registers twelve widgets under 18.6 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.6']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name), name).toBeTruthy();
      expect(customElements.get('usa-' + name), name).toBeTruthy();
    }
  });

  it('compass: a slider that snaps to the points while dragged and steps with keys', () => {
    const c = mount<any>('<mo-compass value="40"></mo-compass>');
    const dial = q(c, '.usa-compass-dial');
    expect(dial.getAttribute('role')).toBe('slider');
    expect(dial.getAttribute('aria-valuenow')).toBe('40');
    const got = events(c, 'change');
    key(dial, 'ArrowRight');
    expect(c.value).toBe(41);
    key(dial, 'ArrowLeft', { shiftKey: true });
    expect(c.value).toBe(31);
    key(dial, 'PageUp');
    expect(c.value).toBe(45);
    key(dial, 'Home');
    expect(c.value).toBe(0);
    key(dial, 'ArrowLeft');
    expect(c.value).toBe(359);
    expect(got.at(-1)).toEqual({ value: 359, point: 'north' });
    box(dial, 100, 100);
    const input = events(c, 'input');
    // 2° short of east snaps onto it
    const a = (88 * Math.PI) / 180;
    pointer(dial, 'pointerdown', 50 + 40 * Math.sin(a), 50 - 40 * Math.cos(a));
    expect(c.value).toBe(90);
    expect(input.at(-1)).toEqual({ value: 90, point: 'east' });
    pointer(dial, 'pointerup', 50 + 40 * Math.sin(a), 50 - 40 * Math.cos(a));
    expect(got.at(-1)).toEqual({ value: 90, point: 'east' });
  });

  it('barometer: keys move the pressure, the brass hand sets a reference and the trend follows', () => {
    const b = mount<any>('<mo-barometer value="1013"></mo-barometer>');
    const dial = q(b, '.usa-barometer-dial');
    expect(dial.getAttribute('role')).toBe('slider');
    const set = events(b, 'set');
    const change = events(b, 'change');
    tap(q(b, '.usa-barometer-set'));
    expect(set).toEqual([{ value: 1013 }]);
    expect(b.setPoint).toBe(1013);
    key(dial, 'ArrowUp');
    key(dial, 'ArrowUp');
    expect(change.at(-1)).toEqual({ value: 1015, word: 'Fair', trend: 'rising' });
    key(dial, 'Home');
    expect(change.at(-1)).toEqual({ value: BARO.min, word: 'Stormy', trend: 'falling' });
  });

  it('rain gauge: a shower adds rain, a full gauge runs over, emptying starts again', () => {
    vi.useFakeTimers();
    const r = mount<any>('<mo-rain-gauge max="5" shower="1"></mo-rain-gauge>');
    const tube = q(r, '.usa-rain-gauge-tube');
    expect(tube.getAttribute('role')).toBe('meter');
    const shower = q(r, '.usa-rain-gauge-shower');
    const change = events(r, 'change');
    const full = events(r, 'full');
    tap(shower);
    expect(r.value).toBe(1);
    expect(change.at(-1)).toEqual({ value: 1, word: 'A light shower' });
    // held: once at once, then again and again
    pointer(shower, 'pointerdown');
    vi.advanceTimersByTime(1000);
    pointer(shower, 'pointerup');
    expect(r.value).toBe(5);
    expect(full.length).toBeGreaterThan(0);
    const held = r.value;
    vi.advanceTimersByTime(1000);
    expect(r.value).toBe(held);
    const empty = events(r, 'empty');
    tap(q(r, '.usa-rain-gauge-empty'));
    expect(empty).toEqual([{ was: 5 }]);
    expect(r.value).toBe(0);
  });

  it('a held button counts one step for a Space press, not two', () => {
    vi.useFakeTimers();
    const r = mount<any>('<mo-rain-gauge shower="1"></mo-rain-gauge>');
    const shower = q(r, '.usa-rain-gauge-shower');
    key(shower, ' ');
    keyUp(shower, ' ');
    // the click a button fires after Space comes up
    tap(shower);
    expect(r.value).toBe(1);
    vi.advanceTimersByTime(10);
    tap(shower);
    expect(r.value).toBe(2);
  });

  it('anemometer: the range sets the wind, with the Beaufort name; a gust is reported', () => {
    const a = mount<any>('<mo-anemometer value="6"></mo-anemometer>');
    const range = q<HTMLInputElement>(a, 'input');
    expect(range.type).toBe('range');
    const change = events(a, 'change');
    range.value = '12';
    range.dispatchEvent(new Event('change', { bubbles: true }));
    expect(change.at(-1)).toEqual({ value: 12, force: 6, name: 'Strong breeze' });
    const gust = events(a, 'gust');
    tap(q(a, '.usa-anemometer-gust'));
    expect(gust).toHaveLength(1);
    expect(gust[0].peak).toBeGreaterThan(0);
  });

  it('sundial: keys move the time by quarter hours within the day', () => {
    const s = mount<any>('<mo-sundial value="720" lat="52"></mo-sundial>');
    const plate = q(s, '.usa-sundial-plate');
    expect(plate.getAttribute('role')).toBe('slider');
    const change = events(s, 'change');
    key(plate, 'ArrowRight');
    expect(change.at(-1)).toEqual({ value: 735, time: '12:15' });
    key(plate, 'End');
    expect(s.value).toBe(1080);
    key(plate, 'ArrowRight');
    expect(s.value).toBe(1080);
  });

  it('campfire: lights, takes a log, burns down by the clock and can be put out', () => {
    vi.useFakeTimers();
    const f = mount<any>('<mo-campfire heat="0.3" burn="1"></mo-campfire>');
    const toggle = q(f, '.usa-campfire-toggle');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    const light = events(f, 'light');
    const logs = events(f, 'log');
    const out = events(f, 'out');
    press(toggle);
    expect(light).toHaveLength(1);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    press(q(f, '.usa-campfire-add'));
    expect(logs[0].heat).toBeCloseTo(0.64, 2);
    vi.advanceTimersByTime(30000);
    expect(f.heat).toBeLessThan(0.64);
    expect(f.lit).toBe(true);
    vi.advanceTimersByTime(60000);
    expect(out).toEqual([{ reason: 'burnt down' }]);
    expect(f.lit).toBe(false);
    // lighting a spent fire puts a fresh log on it
    press(toggle);
    expect(light).toHaveLength(2);
    expect(f.heat).toBeCloseTo(0.34, 2);
    press(toggle);
    expect(out.at(-1)).toEqual({ reason: 'put out' });
  });

  it('star finder: keys turn the hours, the arrows change the month, the list follows', () => {
    const s = mount<any>('<mo-star-finder value="1320" month="1" lat="52"></mo-star-finder>');
    const wheel = q(s, '.usa-star-finder-wheel');
    expect(wheel.getAttribute('role')).toBe('slider');
    const change = events(s, 'change');
    key(wheel, 'ArrowRight');
    expect(change.at(-1).value).toBe(1335);
    expect(change.at(-1).time).toBe('22:15');
    expect(change.at(-1).up).toEqual(expect.arrayContaining(['Orion']));
    tap(q(s, '.usa-star-finder-next'));
    expect(s.month).toBe(2);
    expect(change.at(-1).month).toBe(2);
    tap(q(s, '.usa-star-finder-prev'));
    tap(q(s, '.usa-star-finder-prev'));
    expect(s.month).toBe(12);
  });

  it('trail map: a stepper with aria-current, arrows and an arrival', () => {
    const t = mount<any>('<mo-trail-map stops="Car park, Bridge, Summit"></mo-trail-map>');
    const root = q(t, '.usa-trail-map');
    expect(root.getAttribute('role')).toBe('group');
    const stops = t.querySelectorAll('.usa-trail-map-stop');
    expect(stops).toHaveLength(3);
    expect(stops[0].getAttribute('aria-current')).toBe('step');
    const change = events(t, 'change');
    const arrive = events(t, 'arrive');
    tap(q(t, '.usa-trail-map-next'));
    expect(change.at(-1)).toEqual({ index: 1, stop: 'Bridge' });
    expect(stops[1].getAttribute('aria-current')).toBe('step');
    key(stops[1], 'ArrowRight');
    expect(arrive).toEqual([{ stop: 'Summit' }]);
    key(stops[2], 'Home');
    expect(t.value).toBe(0);
    tap(q(t, '.usa-trail-map-back'));
    expect(t.value).toBe(0);
  });

  it('lantern: a dimmer that also switches on and off', () => {
    const l = mount<any>('<mo-lantern value="60"></mo-lantern>');
    const lamp = q(l, '.usa-lantern-lamp');
    expect(lamp.getAttribute('role')).toBe('slider');
    const change = events(l, 'change');
    key(lamp, 'ArrowUp');
    expect(change.at(-1)).toEqual({ value: 65, on: true });
    key(lamp, 'Enter');
    expect(change.at(-1)).toEqual({ value: 0, on: false });
    key(lamp, ' ');
    expect(change.at(-1)).toEqual({ value: 65, on: true });
    box(lamp, 80, 120);
    pointer(lamp, 'pointerdown', 40, 100);
    pointer(lamp, 'pointermove', 40, 60);
    pointer(lamp, 'pointerup', 40, 60);
    press(lamp);
    expect(l.value).toBe(97);
    expect(change.at(-1)).toEqual({ value: 97, on: true });
  });

  it('kite: holding a reel button lets line out faster and faster; no wind, no height', () => {
    vi.useFakeTimers();
    const k = mount<any>('<mo-kite value="30" wind="6"></mo-kite>');
    const spin = q(k, '[role="spinbutton"]');
    expect(spin).toBeTruthy();
    const change = events(k, 'change');
    key(spin, 'ArrowUp');
    expect(change.at(-1)).toEqual({ value: 31, height: kiteHeight(31, 6) });
    const out = q(k, '.usa-kite-out');
    pointer(out, 'pointerdown');
    vi.advanceTimersByTime(400 + 110 * 8);
    pointer(out, 'pointerup');
    expect(k.value).toBeGreaterThan(31 + 9);
    key(spin, 'Home');
    expect(k.value).toBe(0);
    const calm = mount<any>('<mo-kite value="80" wind="1"></mo-kite>');
    const c = events(calm, 'change');
    key(q(calm, '[role="spinbutton"]'), 'ArrowUp');
    expect(c.at(-1).height).toBe(0);
  });

  it('binoculars: the focus ring brings the subject into focus once', () => {
    const b = mount<any>('<mo-binoculars value="8" target="40"></mo-binoculars>');
    const ring = q(b, '.usa-binoculars-ring');
    expect(ring.getAttribute('role')).toBe('slider');
    const sharp = events(b, 'sharp');
    const change = events(b, 'change');
    for (let i = 0; i < 200 && !sharp.length; i++) key(ring, 'ArrowRight');
    expect(sharp).toHaveLength(1);
    expect(isSharp(sharp[0].value, 40)).toBe(true);
    expect(change.at(-1).sharp).toBe(true);
    key(ring, 'End');
    expect(b.value).toBe(500);
    expect(change.at(-1).sharp).toBe(false);
  });

  it('firefly jar: catches up to its size and lets them go', () => {
    const j = mount<any>('<mo-firefly-jar value="1" max="2"></mo-firefly-jar>');
    const jar = q(j, '.usa-firefly-jar-jar');
    expect(j.querySelectorAll('i')).toHaveLength(1);
    const change = events(j, 'change');
    press(jar);
    press(jar);
    expect(j.value).toBe(2);
    expect(change).toEqual([{ value: 2 }]);
    const release = events(j, 'release');
    press(q(j, '.usa-firefly-jar-release'));
    expect(release).toEqual([{ count: 2 }]);
    expect(j.value).toBe(0);
    expect(j.querySelectorAll('.usa-firefly-jar-glass i, .usa-firefly-jar-jar i')).toHaveLength(0);
  });

  it('disabled: nothing moves and nothing is said', () => {
    for (const t of TAGS) {
      const el = mount<HTMLElement>(`<mo-${t} disabled></mo-${t}>`);
      const got: string[] = [];
      for (const type of ['input', 'change', 'set', 'full', 'empty', 'gust', 'light', 'log', 'out', 'arrive', 'sharp', 'release'])
        el.addEventListener(`usa:${type}`, () => got.push(type));
      el.querySelectorAll<HTMLElement>('button, [tabindex], input').forEach((p) => {
        tap(p);
        press(p);
        key(p, 'ArrowRight');
        key(p, 'Enter');
      });
      expect(got, t).toEqual([]);
    }
  });

  it('remounts cleanly and leaves nothing behind', () => {
    for (const t of TAGS) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
      const n = el.querySelectorAll('*').length;
      expect(n, t).toBeGreaterThan(0);
      const parent = el.parentElement!;
      el.remove();
      expect(el.children.length, t).toBe(0);
      parent.append(el);
      expect(el.querySelectorAll('*').length, t).toBe(n);
    }
  });
});

describe('18.6 field kit on the 18 feel', () => {
  const GLOW: Record<string, string> = {
    compass: '.usa-compass-tip',
    barometer: '.usa-barometer-glass',
    'star-finder': '.usa-star-finder-disc .stars',
    lantern: '.usa-lantern-flame',
    'firefly-jar': '.usa-firefly-jar-glass',
  };

  it('the parts that give off light breathe in light while on screen, and stop off screen', () => {
    installComponentMocks();
    defineWidgets('18.6');
    for (const [t, sel] of Object.entries(GLOW)) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
      const part = el.querySelector(sel)!;
      expect(part, t).toBeTruthy();
      fireAll([part, el], true);
      expect(part.getAttribute(REST_FEEL_ATTR), t).toBe('glow');
      expect((part as HTMLElement).style.getPropertyValue('--mo-rest-period'), t).toBe('5500ms');
      fireAll([part, el], false);
      expect(part.hasAttribute(REST_FEEL_ATTR), t).toBe(false);
      el.remove();
    }
  });

  it('a lit campfire glows in its embers; out, it is still', () => {
    installComponentMocks();
    defineWidgets('18.6');
    const lit = mount<HTMLElement>('<mo-campfire lit></mo-campfire>');
    const e1 = lit.querySelector('.usa-campfire-embers')!;
    fireAll([e1, lit], true);
    expect(e1.getAttribute(REST_FEEL_ATTR)).toBe('glow');
    lit.remove();
    const cold = mount<HTMLElement>('<mo-campfire></mo-campfire>');
    const e2 = cold.querySelector('.usa-campfire-embers')!;
    fireAll([e2, cold], true);
    expect(e2.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('reduced motion and data-mo-era="17" add nothing', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.6');
    const a = mount<HTMLElement>('<mo-barometer></mo-barometer>');
    const g = a.querySelector('.usa-barometer-glass')!;
    fireAll([g, a], true);
    expect(g.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    installComponentMocks();
    html.setAttribute('data-mo-era', '17');
    const b = mount<HTMLElement>('<mo-lantern></mo-lantern>');
    const f = b.querySelector('.usa-lantern-flame')!;
    fireAll([f, b], true);
    expect(f.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    pointer(b.querySelector('.usa-lantern-lamp')!, 'pointerdown');
    expect(b.querySelector(`[${PRESS_FEEL_ATTR}]`)).toBeNull();
  });

  it('buttons and dials sink while pressed (data-mo-press) and let go on release', () => {
    installComponentMocks();
    defineWidgets('18.6');
    const parts: [string, string][] = [
      ['compass', '.usa-compass-dial'], ['barometer', '.usa-barometer-set'], ['rain-gauge', '.usa-rain-gauge-shower'],
      ['anemometer', '.usa-anemometer-gust'], ['sundial', '.usa-sundial-plate'], ['campfire', '.usa-campfire-toggle'],
      ['star-finder', '.usa-star-finder-next'], ['trail-map', '.usa-trail-map-stop'], ['lantern', '.usa-lantern-lamp'],
      ['kite', '.usa-kite-out'], ['binoculars', '.usa-binoculars-ring'], ['firefly-jar', '.usa-firefly-jar-jar'],
    ];
    for (const [t, sel] of parts) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
      const p = el.querySelector(sel)!;
      expect(p, t).toBeTruthy();
      pointer(p, 'pointerdown');
      expect(p.hasAttribute(PRESS_FEEL_ATTR), t).toBe(true);
      pointer(p, 'pointerup');
      expect(p.hasAttribute(PRESS_FEEL_ATTR), t).toBe(false);
      el.remove();
    }
  });
});

describe('18.6 field kit in the catalog, the Store, the demo page and the docs', () => {
  it('lists every part everywhere', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/field-kit.html');
    const doc = read('docs/field-kit-18-6.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.6');
      expect(c.entry).toBe('widgets');
      expect(c.inspiration).toBeUndefined();
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<html lang="zh-CN" data-mo-era="18">');
    expect(page.indexOf('use(breathModule);')).toBeGreaterThan(0);
    expect(page.indexOf('use(breathModule);')).toBeLessThan(page.indexOf('getBreath();'));
    expect(page.match(/<output class="log"/g)?.length).toBe(12);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/field-kit.html');
    expect(read('CHANGELOG.md')).toContain('## [18.6.0]');
    expect(read('docs/MOTION.md')).toContain('Field kit');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.6')");
  });
});
