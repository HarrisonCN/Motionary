import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  radioKey, TIMER, stopTime, thirdsRange, stopText, secText, SAFE_FILTERS, filterIndex, isSafe, paperOf, parseTrays, TRAYS,
  bathAfter, imageUp, mmss, frameLabel, counterAngle, densityAt, transmission, stepAt, turnQuarter, orientText, stripTimes,
  bandShade, F_STOPS, fIndex, sameExposure, fText, devTimeAt, tempWord, paperSize, easelMax, borderOf, TRIM_MIN, afterCut,
  sheetsOf, sheetWord,
} from '../src/components/widgets/dark-kit-18';
import { REST_FEEL_ATTR } from '../src/components/physics/rest-feel';
import { PRESS_FEEL_ATTR } from '../src/components/physics/press-feel';
import { components as cat } from '../showcase/catalog/darkroom.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.9 "Darkroom": twelve darkroom pieces built on the 18 feel from the start: the press sinks and lands on
// spring.alive, the parts that give off light breathe in light only (family `glow`, ±3 %), nothing moves at rest,
// `data-mo-era="17"` adds nothing and reduced motion keeps everything still.

const TAGS = ['enlarger-timer', 'safelight', 'process-trays', 'film-advance', 'step-wedge', 'negative-carrier', 'test-strip', 'lens-aperture', 'chem-thermometer', 'enlarging-easel', 'paper-trimmer', 'paper-safe'];
const html = document.documentElement;
const read = (f: string) => readFileSync(f, 'utf8');
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const pointer = (el: Element, type: string, x = 0, y = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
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

describe('18.9 darkroom maths', () => {
  it('f-stop timing: thirds of a stop from a base time, its ends and its words', () => {
    expect(stopTime(10, 0)).toBe(10);
    expect(stopTime(10, 3)).toBe(20);
    expect(stopTime(10, -3)).toBe(5);
    expect(stopTime(10, 1)).toBe(12.6);
    expect(stopTime(10, 99)).toBe(TIMER.max);
    expect(stopTime(1, -9)).toBe(TIMER.min);
    const [lo, hi] = thirdsRange(12);
    expect(stopTime(12, lo)).toBeGreaterThanOrEqual(TIMER.min);
    expect(stopTime(12, lo - 1)).toBe(TIMER.min);
    expect(stopTime(12, hi)).toBeLessThanOrEqual(TIMER.max);
    expect(stopText(0)).toBe('base');
    expect(stopText(1)).toBe('+1/3 stop');
    expect(stopText(3)).toBe('+1 stop');
    expect(stopText(-4)).toBe('−1 1/3 stops');
    expect(stopText(6)).toBe('+2 stops');
    expect(secText(7)).toBe('7.0 s');
  });
  it('radio keys wrap; safelight filters and papers', () => {
    expect(radioKey(0, 'ArrowLeft', 3)).toBe(2);
    expect(radioKey(2, 'ArrowDown', 3)).toBe(0);
    expect(radioKey(1, 'End', 3)).toBe(2);
    expect(radioKey(1, 'x', 3)).toBe(null);
    expect(SAFE_FILTERS.map((f) => f.id)).toEqual(['amber', 'red']);
    expect(filterIndex('RED')).toBe(1);
    expect(filterIndex('green')).toBe(0);
    expect(isSafe(0, 'vc')).toBe(true);
    expect(isSafe(1, 'vc')).toBe(false);
    expect(isSafe(1, 'ortho')).toBe(true);
    expect(paperOf('Graded')).toBe('graded');
    expect(paperOf('film')).toBe('vc');
  });
  it('trays: your own line, the bath clock, the image coming up, minutes and seconds', () => {
    expect(parseTrays('')).toEqual(TRAYS);
    expect(parseTrays('Dev:90, Fix: 30')).toEqual([{ name: 'Dev', s: 90 }, { name: 'Fix', s: 30 }]);
    expect(parseTrays('Only:10')).toEqual(TRAYS);
    expect(bathAfter(0, 100)).toBe(1);
    expect(bathAfter(5, 200, 2)).toBe(5.4);
    expect(bathAfter(5, -10)).toBe(5);
    expect(imageUp(0, 60)).toBe(0);
    expect(imageUp(60, 60)).toBe(1);
    expect(imageUp(20, 60)).toBeGreaterThan(1 / 3);
    expect(mmss(65)).toBe('1:05');
    expect(mmss(9)).toBe('0:09');
  });
  it('frame counter, step wedge, carrier and test strip', () => {
    expect(frameLabel(0)).toBe('S');
    expect(frameLabel(12)).toBe('12');
    expect(frameLabel(37)).toBe('E');
    expect(counterAngle(3)).toBe(30);
    expect(densityAt(0)).toBe(0);
    expect(densityAt(7)).toBe(1.05);
    expect(densityAt(4, 0.3)).toBe(1.2);
    expect(transmission(0)).toBe(100);
    expect(transmission(0.3)).toBe(50);
    expect(transmission(1)).toBe(10);
    expect(transmission(2)).toBe(1);
    expect(transmission(3)).toBe(0.1);
    expect(stepAt(0)).toBe(0);
    expect(stepAt(0.5, 21)).toBe(10);
    expect(stepAt(1, 21)).toBe(20);
    expect(turnQuarter(0, 1)).toBe(90);
    expect(turnQuarter(0, -1)).toBe(270);
    expect(turnQuarter(270, 1)).toBe(0);
    expect(orientText(0, false)).toBe('Upright');
    expect(orientText(270, true)).toBe('Turned 90° left, flipped');
    expect(stripTimes(2, 4)).toEqual([2, 2.8, 4, 5.7]);
    expect(stripTimes(3, 3, 'linear')).toEqual([3, 6, 9]);
    expect(stripTimes(2, 50).length).toBe(10);
    expect(bandShade(1, 16)).toBe(0.12);
    expect(bandShade(16, 16)).toBe(0.92);
  });
  it('apertures, time and temperature, easels, the trimmer and the paper safe', () => {
    expect(F_STOPS).toEqual([2.8, 4, 5.6, 8, 11, 16, 22]);
    expect(fIndex(8)).toBe(3);
    expect(fIndex(10)).toBe(4);
    expect(fIndex('x')).toBe(3);
    expect(sameExposure(12, 3, 4)).toBe(24);
    expect(sameExposure(12, 3, 1)).toBe(3);
    expect(fText(0)).toBe('f/2.8');
    expect(devTimeAt(540, 20)).toBe(540);
    expect(devTimeAt(540, 21)).toBe(498);
    expect(devTimeAt(540, 18)).toBe(635);
    expect(tempWord(17.5)).toBe('too cold');
    expect(tempWord(24)).toBe('in range');
    expect(tempWord(24.5)).toBe('too warm');
    expect(paperSize('8x10')).toEqual([203, 254]);
    expect(paperSize('A4')).toEqual([210, 297]);
    expect(paperSize('150x200')).toEqual([150, 200]);
    expect(paperSize('poster')).toEqual([203, 254]);
    expect(easelMax(203, 5)).toBe(193);
    expect(easelMax(60, 30)).toBe(40);
    expect(borderOf(203, 173)).toBe(15);
    expect(TRIM_MIN).toBe(10);
    expect(afterCut(254, 40)).toBe(214);
    expect(afterCut(30, 30)).toBe(null);
    expect(afterCut(254, 5)).toBe(null);
    expect(sheetsOf(200)).toBe(100);
    expect(sheetsOf(undefined)).toBe(25);
    expect(sheetWord(1)).toBe('1 sheet');
    expect(sheetWord(3)).toBe('3 sheets');
  });
});

describe('18.9 darkroom widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.9');
  });

  it('registers twelve widgets under 18.9 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.9']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name), name).toBeTruthy();
      expect(customElements.get('usa-' + name), name).toBeTruthy();
    }
  });

  it('enlarger timer: thirds of a stop on the display, an exposure that counts down, Stop cuts it short', () => {
    vi.useFakeTimers();
    const t = mount<any>('<mo-enlarger-timer value="10"></mo-enlarger-timer>');
    const d = q(t, '[role="spinbutton"]');
    expect(d.textContent).toBe('10.0');
    expect(d.getAttribute('aria-valuetext')).toBe('10.0 s, base');
    const changed = events(t, 'change');
    key(d, 'ArrowUp');
    expect(t.value).toBe(12.6);
    expect(changed.at(-1)).toEqual({ value: 12.6, thirds: 1 });
    key(d, 'PageUp');
    expect(t.value).toBe(25.2);
    expect(q(t, '.usa-enlarger-timer-stop').textContent).toBe('+1 1/3 STOPS');
    key(d, 'Home');
    expect(t.value).toBe(10);
    key(d, 'PageDown');
    const go = q<HTMLButtonElement>(t, '.usa-enlarger-timer-expose');
    const started = events(t, 'start');
    const done = events(t, 'done');
    press(go);
    expect(started).toEqual([{ seconds: 5 }]);
    expect(t.running).toBe(true);
    expect(go.textContent).toBe('Stop');
    key(d, 'ArrowUp');
    expect(t.value).toBe(5);
    vi.advanceTimersByTime(2000);
    expect(t.left).toBe(3);
    expect(done.length).toBe(0);
    vi.advanceTimersByTime(3100);
    expect(done).toEqual([{ seconds: 5, count: 1 }]);
    expect(t.running).toBe(false);
    t.expose();
    vi.advanceTimersByTime(1000);
    const cancel = events(t, 'cancel');
    press(go);
    expect(cancel).toEqual([{ left: 4 }]);
    expect(t.count).toBe(1);
  });

  it('safelight: a switch and a filter radio group; it says when the filter is not safe', () => {
    const s = mount<any>('<mo-safelight paper="vc"></mo-safelight>');
    const sw = q(s, '[role="switch"]');
    const radios = [...s.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['true', 'false']);
    const changed = events(s, 'change');
    press(sw);
    expect(changed.at(-1)).toEqual({ on: true, filter: 'amber', safe: true });
    key(radios[0], 'ArrowRight');
    expect(document.activeElement).toBe(radios[1]);
    expect(s.filter).toBe('red');
    expect(s.safe).toBe(false);
    expect(q(s, '.usa-safelight').hasAttribute('data-unsafe')).toBe(true);
    expect(q(s, '.usa-dark-read').textContent).toBe('On · Red, not safe for variable-contrast paper');
    s.toggle();
    expect(s.on).toBe(false);
    expect(q(s, '.usa-safelight').hasAttribute('data-unsafe')).toBe(false);
  });

  it('process trays: the print goes in, waits for each tray, moves on and comes out', () => {
    vi.useFakeTimers();
    const p = mount<any>('<mo-process-trays trays="Dev:10, Fix:5" speed="10"></mo-process-trays>');
    const move = q<HTMLButtonElement>(p, '.usa-process-trays-move');
    expect(move.textContent).toBe('Put the print in');
    const moved = events(p, 'move');
    const ready = events(p, 'ready');
    press(move);
    expect(moved).toEqual([{ tray: 0, name: 'Dev' }]);
    expect(p.move()).toBe(false);
    expect(move.getAttribute('aria-disabled')).toBe('true');
    vi.advanceTimersByTime(500);
    expect(p.elapsed).toBe(5);
    vi.advanceTimersByTime(600);
    expect(ready).toEqual([{ tray: 0, name: 'Dev' }]);
    expect(p.elapsed).toBe(10);
    expect(move.hasAttribute('aria-disabled')).toBe(false);
    press(move);
    expect(p.at).toBe(1);
    expect(move.textContent).toBe('Take it out');
    expect(q(p, '[aria-current="step"]').getAttribute('aria-label')).toBe('Fix, 0:05, 0:00 in');
    vi.advanceTimersByTime(700);
    const finished = events(p, 'finish');
    expect(p.move()).toBe(true);
    expect(finished.length).toBe(1);
    expect(p.finished).toBe(true);
    press(q(p, '.usa-process-trays-reset'));
    expect(p.at).toBe(-1);
  });

  it('film advance: S, then frames, then E; rewind starts again', () => {
    const f = mount<any>('<mo-film-advance frames="3"></mo-film-advance>');
    const lever = q(f, '.usa-film-advance-lever');
    const counter = q(f, '.usa-film-advance-counter');
    expect(counter.textContent).toBe('S');
    const adv = events(f, 'advance');
    const end = events(f, 'end');
    press(lever);
    press(lever);
    f.advance();
    expect(adv).toEqual([{ frame: 1 }, { frame: 2 }, { frame: 3 }]);
    expect(counter.textContent).toBe('3');
    f.advance();
    expect(end.length).toBe(1);
    expect(counter.textContent).toBe('E');
    expect(lever.getAttribute('aria-disabled')).toBe('true');
    expect(f.advance()).toBe(false);
    const rew = events(f, 'rewind');
    press(q(f, '.usa-film-advance-rewind'));
    expect(rew).toEqual([{ was: 3 }]);
    expect(f.value).toBe(0);
  });

  it('step wedge: the probe reads density and light by key or by dragging', () => {
    const w = mount<any>('<mo-step-wedge></mo-step-wedge>');
    const probe = q(w, '[role="slider"]');
    expect(probe.getAttribute('aria-valuemax')).toBe('20');
    const changed = events(w, 'change');
    key(probe, 'ArrowRight');
    key(probe, 'PageUp');
    expect(changed.at(-1)).toEqual({ step: 6, density: 0.9, transmission: 13 });
    expect(probe.getAttribute('aria-valuetext')).toBe('Step 6, density 0.90, 13% light');
    const b = q(w, '.usa-step-wedge-box');
    box(b, 234, 80);
    pointer(b, 'pointerdown', 12 + 210 * 0.99);
    pointer(b, 'pointerup', 12 + 210 * 0.99);
    expect(w.value).toBe(20);
    expect(w.density).toBe(3);
    expect(w.transmission).toBe(0.1);
  });

  it('negative carrier: quarter turns both ways, a flip, and keys on the carrier', () => {
    const c = mount<any>('<mo-negative-carrier></mo-negative-carrier>');
    const changed = events(c, 'change');
    press(q(c, '.usa-negative-carrier-right'));
    press(q(c, '.usa-negative-carrier-flip'));
    expect(changed.at(-1)).toEqual({ rotate: 90, flip: true });
    const frame = q(c, '[role="img"]');
    key(frame, 'l');
    key(frame, 'l');
    expect(c.rotate).toBe(270);
    expect(frame.getAttribute('aria-label')).toBe('Negative carrier: Turned 90° left, flipped');
    expect(q(c, '.usa-negative-carrier-flip').getAttribute('aria-pressed')).toBe('true');
    c.flipOver();
    expect(c.flip).toBe(false);
  });

  it('test strip: a radio group of bands half a stop apart; picking one gives its time', () => {
    const s = mount<any>('<mo-test-strip base="4" count="5"></mo-test-strip>');
    const bands = [...s.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    expect(s.times).toEqual([4, 5.7, 8, 11.3, 16]);
    expect(s.value).toBe(-1);
    expect(s.seconds).toBe(null);
    expect(bands[0].tabIndex).toBe(0);
    const changed = events(s, 'change');
    press(bands[2]);
    expect(changed).toEqual([{ index: 2, seconds: 8 }]);
    key(bands[2], 'ArrowRight');
    expect(s.seconds).toBe(11.3);
    expect(document.activeElement).toBe(bands[3]);
    const lin = mount<any>('<mo-test-strip base="3" count="3" mode="linear" value="1"></mo-test-strip>');
    expect(lin.seconds).toBe(6);
  });

  it('lens aperture: a stop at a time; the time for the same print follows', () => {
    const l = mount<any>('<mo-lens-aperture value="8" time="12"></mo-lens-aperture>');
    const ring = q(l, '[role="spinbutton"]');
    expect(ring.getAttribute('aria-valuetext')).toBe('f/8, 12.0 s for the same print');
    const changed = events(l, 'change');
    key(ring, 'ArrowUp');
    expect(changed.at(-1)).toEqual({ f: 11, stops: 1, seconds: 24 });
    press(q(l, '.usa-lens-aperture-open'));
    press(q(l, '.usa-lens-aperture-open'));
    expect(l.value).toBe(5.6);
    expect(l.seconds).toBe(6);
    key(ring, 'Home');
    expect(q<HTMLButtonElement>(l, '.usa-lens-aperture-open').disabled).toBe(true);
    key(ring, 'End');
    expect(l.value).toBe(22);
    expect(l.seconds).toBe(96);
  });

  it('chemistry thermometer: half degrees, the developing time and the warning outside the range', () => {
    const t = mount<any>('<mo-chem-thermometer value="20" time="540"></mo-chem-thermometer>');
    const glass = q(t, '[role="slider"]');
    expect(glass.getAttribute('aria-orientation')).toBe('vertical');
    const changed = events(t, 'change');
    key(glass, 'ArrowUp');
    key(glass, 'ArrowUp');
    expect(changed.at(-1)).toEqual({ temp: 21, seconds: 498, range: 'in range' });
    key(glass, 'PageUp');
    key(glass, 'PageUp');
    expect(t.value).toBe(25);
    expect(q(t, '.usa-chem-thermometer').hasAttribute('data-out')).toBe(true);
    box(glass, 46, 168);
    pointer(glass, 'pointerdown', 20, 168 - 24);
    pointer(glass, 'pointerup', 20, 168 - 24);
    expect(t.value).toBe(14);
    expect(glass.getAttribute('aria-valuetext')).toBe('14.0 °C, develop 14:38, too cold');
  });

  it('enlarging easel: the blades set width and height inside the borders; the corner drags both', () => {
    const e = mount<any>('<mo-enlarging-easel paper="8x10" min-border="10"></mo-enlarging-easel>');
    const [bw, bh] = [...e.querySelectorAll('[role="slider"]')] as HTMLElement[];
    expect(e.width).toBe(173);
    expect(e.border).toEqual([15, 15]);
    const changed = events(e, 'change');
    key(bw, 'PageUp');
    key(bw, 'PageUp');
    expect(e.width).toBe(183);
    key(bh, 'ArrowDown');
    expect(changed.at(-1)).toEqual({ width: 183, height: 223, border: [10, 15.5] });
    const base = q(e, '.usa-enlarging-easel-base');
    box(base, 180, 225);
    pointer(base, 'pointerdown', 90 + 45, 112.5 + 45);
    pointer(base, 'pointerup', 90 + 45, 112.5 + 45);
    expect(e.width).toBe(102);
    expect(e.height).toBe(102);
  });

  it('paper trimmer: the guide sets the strip, Cut takes it off, it will not cut what does not fit', () => {
    const t = mount<any>('<mo-paper-trimmer length="100" value="40"></mo-paper-trimmer>');
    const cut = q<HTMLButtonElement>(t, '.usa-paper-trimmer-cut');
    const cuts = events(t, 'cut');
    press(cut);
    expect(cuts).toEqual([{ width: 40, left: 60, count: 1 }]);
    t.cut();
    expect(t.left).toBe(20);
    expect(t.cut()).toBe(false);
    expect(cut.getAttribute('aria-disabled')).toBe('true');
    const guide = q(t, '[role="slider"]');
    key(guide, 'Home');
    expect(t.value).toBe(10);
    expect(t.cut()).toBe(true);
    expect(t.count).toBe(3);
    press(q(t, '.usa-paper-trimmer-reset'));
    expect(t.left).toBe(100);
  });

  it('paper safe: the drawer opens and closes; sheets come out only while it is open', () => {
    const s = mount<any>('<mo-paper-safe value="2"></mo-paper-safe>');
    const drawer = q(s, '.usa-paper-safe-drawer');
    expect(drawer.getAttribute('aria-expanded')).toBe('false');
    expect(s.take()).toBe(false);
    const opened = events(s, 'open');
    press(drawer);
    expect(opened.length).toBe(1);
    const taken = events(s, 'take');
    const empty = events(s, 'empty');
    press(q(s, '.usa-paper-safe-take'));
    s.take();
    expect(taken).toEqual([{ left: 1 }, { left: 0 }]);
    expect(empty.length).toBe(1);
    expect(s.take()).toBe(false);
    s.toggle();
    expect(s.open).toBe(false);
    expect(q(s, '.usa-dark-read').textContent).toBe('Empty');
  });

  it('disabled: nothing moves and nothing is said', () => {
    for (const t of TAGS) {
      const el = mount<any>(`<mo-${t} disabled></mo-${t}>`);
      const got: string[] = [];
      for (const type of ['change', 'start', 'done', 'move', 'advance', 'cut', 'take', 'open', 'close', 'end']) el.addEventListener(`usa:${type}`, () => got.push(type));
      for (const b of el.querySelectorAll('button')) press(b);
      for (const f of el.querySelectorAll('[tabindex]')) for (const k of ['ArrowRight', 'ArrowUp', 'Enter', 'End', 'r', 'f']) key(f, k);
      el.expose?.(); el.move?.(); el.advance?.(); el.cut?.(); el.take?.(); el.toggle?.(); el.turn?.(1); el.flipOver?.();
      expect(got, t).toEqual([]);
      el.remove();
    }
  });

  it('remounts cleanly and leaves nothing behind', () => {
    for (const t of TAGS) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
      const parent = el.parentNode!;
      el.remove();
      expect(el.children.length, t).toBe(0);
      parent.append(el);
      expect(el.querySelectorAll('.usa-dark').length, t).toBe(1);
      el.remove();
    }
  });
});

describe('18.9 darkroom on the 18 feel', () => {
  it('the parts that give off light breathe in light while on screen, and stop off screen', () => {
    installComponentMocks();
    defineWidgets('18.9');
    const GLOW: Record<string, [string, string]> = {
      'enlarger-timer': ['<mo-enlarger-timer></mo-enlarger-timer>', '.usa-enlarger-timer-display'],
      safelight: ['<mo-safelight on></mo-safelight>', '.usa-safelight-lamp'],
      'step-wedge': ['<mo-step-wedge></mo-step-wedge>', '.usa-step-wedge-box'],
    };
    for (const [t, [markup, sel]] of Object.entries(GLOW)) {
      const el = mount<HTMLElement>(markup);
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

  it('the safelight only glows while it is on', () => {
    installComponentMocks();
    defineWidgets('18.9');
    const s = mount<any>('<mo-safelight></mo-safelight>');
    const lamp = s.querySelector('.usa-safelight-lamp')!;
    fireAll([lamp, s], true);
    expect(lamp.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    s.toggle();
    expect(lamp.getAttribute(REST_FEEL_ATTR)).toBe('glow');
    s.toggle();
    expect(lamp.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('reduced motion and data-mo-era="17" add nothing', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.9');
    const a = mount<HTMLElement>('<mo-enlarger-timer></mo-enlarger-timer>');
    const d = a.querySelector('.usa-enlarger-timer-display')!;
    fireAll([d, a], true);
    expect(d.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    installComponentMocks();
    html.setAttribute('data-mo-era', '17');
    const b = mount<HTMLElement>('<mo-step-wedge></mo-step-wedge>');
    const f = b.querySelector('.usa-step-wedge-box')!;
    fireAll([f, b], true);
    expect(f.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    const c = mount<HTMLElement>('<mo-paper-safe></mo-paper-safe>');
    pointer(c.querySelector('.usa-paper-safe-drawer')!, 'pointerdown');
    expect(c.querySelector(`[${PRESS_FEEL_ATTR}]`)).toBeNull();
  });

  it('buttons, levers and probes sink while pressed (data-mo-press) and let go on release', () => {
    installComponentMocks();
    defineWidgets('18.9');
    const parts: [string, string][] = [
      ['enlarger-timer', '.usa-enlarger-timer-expose'], ['safelight', '.usa-safelight-switch'], ['process-trays', '.usa-process-trays-move'],
      ['film-advance', '.usa-film-advance-lever'], ['step-wedge', '.usa-step-wedge-probe'], ['negative-carrier', '.usa-negative-carrier-flip'],
      ['test-strip', '.usa-test-strip-band'], ['lens-aperture', '.usa-lens-aperture-close'], ['chem-thermometer', '.usa-chem-thermometer-glass'],
      ['enlarging-easel', '.usa-enlarging-easel-blade'], ['paper-trimmer', '.usa-paper-trimmer-cut'], ['paper-safe', '.usa-paper-safe-drawer'],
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

describe('18.9 darkroom in the catalog, the Store, the demo page and the docs', () => {
  it('lists every part everywhere', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/darkroom.html');
    const doc = read('docs/darkroom-18-9.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.9');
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
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/darkroom.html');
    expect(read('CHANGELOG.md')).toContain('## [18.9.0]');
    expect(read('docs/MOTION.md')).toContain('Darkroom');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.9')");
  });
});
