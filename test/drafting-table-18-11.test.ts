import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  VERNIER, snapCaliper, vernierLine, vernierMiss, caliperText, wheelTurn, caliperRun,
  LEG, hingeHeight, compassPose, snapRadius, radiusText, arcPath, FULL_SWEEP,
  logPlace, placeValue, readStep, snapReading, ruleFor, ruleRead, figures, scaleMarks,
} from '../src/components/widgets/drafting-kit-18';
import { REST_FEEL_ATTR } from '../src/components/physics/rest-feel';
import { components as cat } from '../showcase/catalog/drafting-table.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.11 drafting table: three pieces made to "The bar" in docs/design-spec.md. A vernier caliper (a length), a drafting
// compass (a radius) and a slide rule (a product), each the real instrument and its signature move.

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
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
const box = (el: Element, w: number, h: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: w, bottom: h, width: w, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
const q = <T extends Element = HTMLElement>(el: Element, sel: string) => el.querySelector(sel) as T;

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-mo-era');
});

describe('18.11 drafting table arithmetic', () => {
  it('the caliper: a long vernier of 20 divisions over 39 mm reads to 0.05 mm', () => {
    expect(VERNIER).toEqual({ divisions: 20, pitch: 1.95, resolution: 0.05 });
    expect([snapCaliper(23.46), snapCaliper(23.48), snapCaliper(-4), snapCaliper(140), snapCaliper(NaN)]).toEqual([23.45, 23.5, 0, 100, 0]);
    // with the jaw at n + 0.05k, vernier line k stands on a beam line
    expect([vernierLine(23.45), vernierLine(23), vernierLine(0.95), vernierLine(23.47)]).toEqual([9, 0, 19, null]);
    expect(vernierMiss(23.45, 9)).toBe(0);
    expect(vernierMiss(23.45, 8)).toBe(0.05);
    expect(vernierMiss(23.45, 10)).toBe(0.05);
    expect([caliperText(23.45), caliperText(0), caliperText(100)]).toEqual(['23.45 mm', '0.00 mm', '100.00 mm']);
    expect(wheelTurn(0)).toBe(0);
    expect(wheelTurn(Math.PI * 8 / 4)).toBe(90);
    expect([caliperRun(10), caliperRun(100), caliperRun(-100), caliperRun(1000)]).toEqual([0, 14, -14, 30]);
  });

  it('the compass: the hinge stands lower as the legs open, and its shadow comes in', () => {
    expect(hingeHeight(0)).toBe(LEG);
    expect(hingeHeight(2 * LEG)).toBe(0);
    expect(hingeHeight(60)).toBeLessThan(hingeHeight(10));
    const closed = compassPose(5), open = compassPose(60);
    expect(closed.shadow).toBeGreaterThan(open.shadow);
    expect(closed.scale).toBeGreaterThan(open.scale);
    expect(open.scale).toBeGreaterThan(1);
    expect([snapRadius(24.4), snapRadius(24.6), snapRadius(2), snapRadius(99), snapRadius(31, 5)]).toEqual([24, 25, 5, 60, 30]);
    expect(radiusText(32)).toBe('r 32 mm · Ø 64 mm');
    expect(radiusText(12.5)).toBe('r 12.5 mm · Ø 25 mm');
  });

  it('the compass draws an arc either way round, and a whole turn is the whole circle', () => {
    expect(arcPath(150, 150, 20, 0, 0)).toBe('');
    expect(arcPath(150, 150, 20, 0, 90)).toBe('M150 130A20 20 0 0 1 170 150');
    expect(arcPath(150, 150, 20, 0, -90)).toBe('M150 130A20 20 0 0 0 130 150');
    expect(arcPath(150, 150, 20, 0, 270)).toContain(' 0 1 1 ');
    expect(arcPath(150, 150, 20, 0, 360)).toMatch(/Z$/);
    expect(FULL_SWEEP).toBeGreaterThan(340);
    expect(FULL_SWEEP).toBeLessThan(360);
  });

  it('the slide rule: places on C and D are logarithms, and it reads as finely as the marks allow', () => {
    expect([logPlace(1), logPlace(10), logPlace(2)]).toEqual([0, 1, 0.301]);
    expect([placeValue(0), placeValue(1), placeValue(0.301)]).toEqual([1, 10, 2]);
    expect([readStep(1.5), readStep(3), readStep(7)]).toEqual([0.01, 0.02, 0.05]);
    expect([snapReading(1.234), snapReading(3.33), snapReading(7.07), snapReading(0.4), snapReading(12)]).toEqual([1.23, 3.34, 7.05, 1, 10]);
    expect([figures(2.5), figures(12.5), figures(7.04), figures(31.62), figures(0.5)]).toEqual(['2.5', '12.5', '7.04', '31.6', '0.5']);
  });

  it('the slide rule multiplies by adding lengths, with the right index when the answer would run off', () => {
    const p = ruleFor(2, 3);
    expect(p.slide).toBeCloseTo(logPlace(2), 3);
    expect(ruleRead(p.slide, p.cursor)).toEqual({ a: 2, b: 3, product: 6 });
    const q2 = ruleFor(4, 5); // 20 runs off the end: the slide goes left and its right index stands over 4
    expect(q2.slide).toBeLessThan(0);
    const r = ruleRead(q2.slide, q2.cursor);
    expect(r.a).toBeCloseTo(4, 2);
    expect(r.b).toBeCloseTo(5, 2);
    expect(r.product).toBeCloseTo(20, 1);
    // the hairline past the end of the slide reads nothing on C
    expect(ruleRead(0.5, 0.2)).toEqual({ a: ruleRead(0.5, 0.2).a, b: null, product: null });
  });

  it('the marks of a C or D scale: 1 to 10 over the rule, finer at the left', () => {
    const m = scaleMarks(360);
    expect(m[0]).toEqual([0, 3]);
    expect(m.at(-1)).toEqual([360, 3]);
    expect(m.filter(([, s]) => s === 3)).toHaveLength(10);
    const xs = m.map(([x]) => x);
    expect(xs.every((x, i) => i === 0 || x > xs[i - 1])).toBe(true);
    expect(m.length).toBeGreaterThan(250);
  });
});

describe('18.11 drafting table elements', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.11');
  });

  it('register under 18.11 beside the watch crown, with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.11'])).toEqual(['usa-watch-crown', 'usa-vernier-caliper', 'usa-drafting-compass', 'usa-slide-rule']);
    for (const t of ['vernier-caliper', 'drafting-compass', 'slide-rule']) {
      expect(customElements.get(`mo-${t}`)).toBeTruthy();
      expect(customElements.get(`usa-${t}`)).toBeTruthy();
    }
  });

  it('caliper: draws the reading, lights the coinciding vernier line, steps by keys and settles with one change', () => {
    const c = mount<any>('<mo-vernier-caliper value="23.45" label="Bore"></mo-vernier-caliper>');
    const tool = q(c, '[role="slider"]');
    expect(tool.getAttribute('aria-label')).toBe('Bore');
    expect(tool.getAttribute('aria-valuenow')).toBe('23.45');
    expect(tool.getAttribute('aria-valuetext')).toBe('23.45 mm');
    expect(q(c, '.usa-vcal-num').textContent).toBe('23.45');
    const lit = [...c.querySelectorAll('.usa-vcal-vl')] as SVGElement[];
    expect(lit).toHaveLength(21);
    expect(lit[9].style.opacity).toBe('1');
    expect(lit[8].style.opacity).toBe('0');
    expect(q(c, '.usa-vcal-slider').style.translate).toBe(`${Math.round(23.45 * 2.4 * 1000) / 1000}em 0`);
    const input = events(c, 'input'), change = events(c, 'change');
    key(tool, 'ArrowRight');
    expect(input.at(-1)).toEqual({ value: 23.5 });
    expect(change).toEqual([{ value: 23.5 }]);
    key(tool, 'ArrowRight', { shiftKey: true });
    key(tool, 'PageDown');
    expect(c.value).toBe(14.5);
    key(tool, 'Home');
    expect(c.value).toBe(0);
    key(tool, 'End');
    expect(change.at(-1)).toEqual({ value: 100 });
  });

  it('caliper: dragging the slider moves the jaw by the same millimetres; the thumbwheel rolls 0.05 mm a notch', () => {
    const c = mount<any>('<mo-vernier-caliper value="10"></mo-vernier-caliper>');
    box(q(c, '.usa-vcal-tool'), 400, 128);
    const grip = q(c, '.usa-vcal-grip'), wheel = q(c, '.usa-vcal-wheel');
    const change = events(c, 'change');
    pointer(grip, 'pointerdown', 100, 50);
    pointer(grip, 'pointermove', 100 + 2.4 * 12, 50);
    expect(c.hasAttribute('value')).toBe(true);
    pointer(grip, 'pointerup', 100 + 2.4 * 12, 50);
    expect(c.value).toBe(22);
    expect(change.at(-1)).toEqual({ value: 22 });
    pointer(wheel, 'pointerdown', 90, 80);
    pointer(wheel, 'pointermove', 90, 80 - 9);
    pointer(wheel, 'pointerup', 90, 71);
    expect(c.value).toBe(22.15);
  });

  it('caliper: the lock screw holds the jaw; keys and the slider then leave it where it is', () => {
    const c = mount<any>('<mo-vernier-caliper value="40"></mo-vernier-caliper>');
    const screw = q<HTMLButtonElement>(c, '.usa-vcal-lock');
    const lock = events(c, 'lock');
    expect(screw.getAttribute('aria-pressed')).toBe('false');
    screw.click();
    expect(lock).toEqual([{ locked: true }]);
    expect(c.locked).toBe(true);
    expect(screw.getAttribute('aria-pressed')).toBe('true');
    expect(q(c, '[role="slider"]').getAttribute('aria-valuetext')).toBe('40.00 mm, locked');
    key(q(c, '[role="slider"]'), 'ArrowRight');
    expect(c.value).toBe(40);
    c.locked = false;
    expect(q(c, '.usa-vcal').hasAttribute('data-locked')).toBe(false);
    key(q(c, '[role="slider"]'), 'ArrowRight');
    expect(c.value).toBe(40.05);
  });

  it('compass: draws its circle, steps the radius by keys and draws the new circle with the last one left faint', () => {
    const k = mount<any>('<mo-drafting-compass value="24" label="Hole"></mo-drafting-compass>');
    const sheet = q(k, '[role="slider"]');
    expect(sheet.getAttribute('aria-label')).toBe('Hole');
    expect(sheet.getAttribute('aria-valuetext')).toBe('r 24 mm · Ø 48 mm');
    expect(q(k, '.usa-dcmp-num').textContent).toBe('24');
    expect(q(k, '.usa-dcmp-dia').textContent).toBe('Ø 48');
    expect(q(k, '.usa-dcmp-arc').getAttribute('d')).toMatch(/Z$/);
    const change = events(k, 'change'), circle = events(k, 'circle');
    key(sheet, 'ArrowUp');
    expect(change).toEqual([{ radius: 25, diameter: 50 }]);
    expect(circle).toEqual([{ radius: 25 }]);
    expect(q(k, '.usa-dcmp-ghost').getAttribute('d')).toMatch(/Z$/);
    expect(q(k, '.usa-dcmp-arc').getAttribute('d')).toContain('A50 50');
    key(sheet, 'PageUp');
    key(sheet, 'End');
    expect(k.value).toBe(60);
    key(sheet, 'Home');
    expect(change.at(-1)).toEqual({ radius: 5, diameter: 10 });
  });

  it('compass: pulling the lead outwards opens the legs by the same millimetres', () => {
    const k = mount<any>('<mo-drafting-compass value="20"></mo-drafting-compass>');
    const sheet = q(k, '.usa-dcmp-sheet');
    box(sheet, 300, 300);
    const change = events(k, 'change');
    // take hold 20 mm right of the centre (2 units a mm), then pull 10 mm further out
    pointer(sheet, 'pointerdown', 150 + 40, 150);
    pointer(sheet, 'pointermove', 150 + 50, 150);
    pointer(sheet, 'pointermove', 150 + 60, 150);
    pointer(sheet, 'pointerup', 150 + 60, 150);
    expect(k.value).toBe(30);
    expect(change.at(-1)).toEqual({ radius: 30, diameter: 60 });
  });

  it('slide rule: shows a × b = product, and the slide and the hairline are sliders', () => {
    const r = mount<any>('<mo-slide-rule a="2" b="3"></mo-slide-rule>');
    const [slide, hair] = [...r.querySelectorAll('[role="slider"]')] as HTMLElement[];
    expect(q(r, '[role="group"]').getAttribute('aria-label')).toBe('Multiply');
    expect(slide.getAttribute('aria-valuetext')).toBe('index over 2 on D');
    expect(hair.getAttribute('aria-valuetext')).toBe('3 on C, 6');
    expect([...r.querySelectorAll('.usa-srul-n')].map((e) => e.textContent)).toEqual(['2', '3', '6']);
    expect(r.product).toBe(6);
    const change = events(r, 'change');
    key(hair, 'ArrowRight');
    expect(change.at(-1)).toEqual({ a: 2, b: 3.02, product: 6.04 });
    // the slide moves on its own, as on a real rule: the hairline stays over 6.04 on D, so C under it now reads 3
    key(slide, 'ArrowRight');
    expect(change.at(-1)).toEqual({ a: 2.02, b: 3, product: 6.06 });
  });

  it('slide rule: 4 × 5 is worked with the right index, and setting a and b from code moves both', () => {
    const r = mount<any>('<mo-slide-rule a="4" b="5"></mo-slide-rule>');
    expect(r.a).toBeCloseTo(4, 2);
    expect(r.b).toBeCloseTo(5, 2);
    expect(r.product).toBeCloseTo(20, 1);
    expect(q(r, '.usa-srul-p').textContent).toBe('20');
    const change = events(r, 'change');
    r.setAttribute('a', '1.5');
    r.setAttribute('b', '2');
    expect(r.a).toBe(1.5);
    expect(r.b).toBe(2);
    expect(r.product).toBe(3);
    expect(change).toEqual([]);
  });

  it('slide rule: dragging the cursor moves the hairline; off the end of the slide it reads nothing on C', () => {
    const r = mount<any>('<mo-slide-rule a="5" b="1.2"></mo-slide-rule>');
    box(q(r, '.usa-srul-rule'), 420, 120);
    const cursor = q(r, '.usa-srul-cursor');
    const change = events(r, 'change');
    pointer(cursor, 'pointerdown', 200, 60);
    pointer(cursor, 'pointermove', 40, 60);
    pointer(cursor, 'pointerup', 40, 60);
    expect(change.at(-1)!.b).toBeNull();
    expect(change.at(-1)!.product).toBeNull();
    expect(q(r, '.usa-srul').hasAttribute('data-off')).toBe(true);
    expect(q(r, '.usa-srul-p').textContent).toBe('—');
  });

  it('disabled: no focus, no keys', () => {
    const c = mount<any>('<mo-vernier-caliper value="5" disabled></mo-vernier-caliper>');
    const k = mount<any>('<mo-drafting-compass value="10" disabled></mo-drafting-compass>');
    const r = mount<any>('<mo-slide-rule disabled></mo-slide-rule>');
    for (const [el, sel] of [[c, '[role="slider"]'], [k, '[role="slider"]'], [r, '[role="slider"]']] as const) {
      const s = q(el, sel);
      expect(s.tabIndex).toBe(-1);
      expect(s.getAttribute('aria-disabled')).toBe('true');
      key(s, 'ArrowRight');
    }
    expect(c.value).toBe(5);
    expect(k.value).toBe(10);
    expect(r.a).toBe(2);
  });

  it('each piece has its own gradient ids, cleans up when removed and builds once when put back', () => {
    const a = mount<HTMLElement>('<mo-vernier-caliper></mo-vernier-caliper>');
    const b = mount<HTMLElement>('<mo-vernier-caliper></mo-vernier-caliper>');
    const ids = (el: Element) => [...el.querySelectorAll('[id]')].map((n) => n.id);
    expect(ids(a).some((i) => ids(b).includes(i))).toBe(false);
    for (const html of ['<mo-vernier-caliper></mo-vernier-caliper>', '<mo-drafting-compass></mo-drafting-compass>', '<mo-slide-rule></mo-slide-rule>']) {
      const w = mount<HTMLElement>(html);
      const parent = w.parentElement!;
      w.remove();
      expect(w.children.length).toBe(0);
      parent.append(w);
      expect(w.children).toHaveLength(1);
    }
  });
});

describe('18.11 drafting table on the 18 feel', () => {
  const parts: [string, string][] = [
    ['<mo-vernier-caliper></mo-vernier-caliper>', '.usa-vcal-sheen'],
    ['<mo-drafting-compass></mo-drafting-compass>', '.usa-dcmp-glow'],
    ['<mo-slide-rule></mo-slide-rule>', '.usa-srul-sheen'],
  ];
  it('at rest only one light breathes on each piece, while on screen', () => {
    installComponentMocks();
    defineWidgets('18.11');
    for (const [html, sel] of parts) {
      const w = mount<HTMLElement>(html);
      const glow = w.querySelector(sel)!;
      fireAll([glow, w], true);
      expect(glow.getAttribute(REST_FEEL_ATTR)).toBe('glow');
      expect(w.querySelectorAll(`[${REST_FEEL_ATTR}]`)).toHaveLength(1);
      fireAll([glow, w], false);
      expect(glow.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    }
  });

  it('reduced motion and the 17 era add no breath', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.11');
    for (const [html, sel] of parts) {
      const w = mount<HTMLElement>(html);
      const glow = w.querySelector(sel)!;
      fireAll([glow, w], true);
      expect(glow.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    }
    installComponentMocks();
    document.documentElement.setAttribute('data-mo-era', '17');
    for (const [html, sel] of parts) {
      const w = mount<HTMLElement>(html);
      const glow = w.querySelector(sel)!;
      fireAll([glow, w], true);
      expect(glow.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    }
  });

  it('the CSS: one accent, the breath ±3 % of light, nothing purple, reduced motion stops what animates', () => {
    for (const [f, p] of [['vernier-caliper', 'vcal'], ['drafting-compass', 'dcmp'], ['slide-rule', 'srul']]) {
      const css = read(`src/components/widgets/${f}-18.css`);
      expect(css).toMatch(new RegExp(`@keyframes usa-${p}-rest \\{0%,100% \\{opacity:calc\\(1 - \\.06 \\* var\\(--mo-rest-depth, 1\\)\\)`));
      expect(css).toContain('prefers-reduced-motion: reduce');
      expect(css).not.toMatch(/#(?:8b5cf6|a855f7|7c3aed)/i);
      expect(css.match(/#2456E8/g)).toHaveLength(1); // the accent is set in one place
    }
    expect(read('src/components/widgets/drafting-compass-18.css')).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.usa-dcmp-arc \{animation:none !important\}/);
  });
});

describe('18.11 drafting table catalog, page and docs', () => {
  it('the catalog entries and the release list', () => {
    expect(cat.map((c: any) => c.tag)).toEqual(['usa-vernier-caliper', 'usa-drafting-compass', 'usa-slide-rule']);
    for (const c of cat) {
      expect(c.since).toBe('18.11');
      expect(c.entry).toBe('widgets');
      expect(RELEASE_COMPONENTS.some((r: any) => r.tag === c.tag)).toBe(true);
    }
  });

  it('the page loads only its own parts, and the doc writes down what was reworked', () => {
    const page = read('showcase/drafting-table.html');
    for (const f of ['vernier-caliper', 'drafting-compass', 'slide-rule']) expect(page).toContain(`from '../dist/widgets/${f}.js'`);
    expect(page).not.toContain('dist/components/widgets.js');
    const doc = read('docs/drafting-table.md');
    expect(doc).toContain('## Reworked before it shipped');
    for (const t of ['<mo-vernier-caliper', '<mo-drafting-compass', '<mo-slide-rule']) expect(doc).toContain(t);
  });
});
