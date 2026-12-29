import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  DAY, parseTime, timeValue, timeText, timePhrase, handAngles, snapMinutes, hoursCrossed, facetLight, crownMinutes, crownRoll,
  flingMinutes, angleOf, turnBy, FLING_TAU,
} from '../src/components/widgets/watch-crown-kit-18';
import { REST_FEEL_ATTR } from '../src/components/physics/rest-feel';
import { components as cat } from '../showcase/catalog/watch-crown.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.11 benchmark: <mo-watch-crown>, the first piece made to "The bar" in docs/design-spec.md. A time picker set like a
// mechanical watch: the crown comes out, the hands go through a gear train, the crown seats and the time is set.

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
const rot = (g: Element) => Number(/rotate\(([-\d.]+)/.exec(g.getAttribute('transform') || '')?.[1]);

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-mo-era');
});

describe('18.11 watch crown arithmetic', () => {
  it('reads and writes a time, and wraps round the day', () => {
    expect([parseTime('10:10'), parseTime('7:05'), parseTime('0730'), parseTime('23:59'), parseTime('00:00')]).toEqual([610, 425, 450, 1439, 0]);
    expect([parseTime('24:00'), parseTime('12:60'), parseTime('noon'), parseTime(null), parseTime('', 5)]).toEqual([610, 610, 610, 610, 5]);
    expect([timeValue(610), timeValue(-10), timeValue(DAY + 61), timeValue(NaN)]).toEqual(['10:10', '23:50', '01:01', '00:00']);
    expect(timeText(0)).toEqual({ time: '12:00', meridiem: 'AM' });
    expect(timeText(12 * 60 + 5)).toEqual({ time: '12:05', meridiem: 'PM' });
    expect(timeText(19 * 60 + 42, 24)).toEqual({ time: '19:42', meridiem: '' });
    expect(timePhrase(7 * 60 + 30)).toBe('7:30 AM');
    expect(timePhrase(7 * 60 + 30, 24)).toBe('07:30');
  });

  it('the gear train: the hour hand turns at a twelfth of the minute hand, the day disc at a twenty-fourth', () => {
    expect(handAngles(0)).toEqual({ minute: 0, hour: 0, day: 0 });
    expect(handAngles(15)).toEqual({ minute: 90, hour: 7.5, day: 3.75 });
    expect(handAngles(10 * 60 + 10)).toEqual({ minute: 60, hour: 305, day: 152.5 });
    expect(handAngles(12 * 60)).toEqual({ minute: 0, hour: 0, day: 180 });
    expect(handAngles(-30).minute).toBe(180);
    for (let m = 0; m < DAY; m += 37) {
      const a = handAngles(m);
      expect((a.hour * 12) % 360).toBeCloseTo(a.minute, 6);
    }
  });

  it('snaps to the step and counts the hours the minute hand passes', () => {
    expect([snapMinutes(10.4), snapMinutes(10.6), snapMinutes(12, 5), snapMinutes(13, 5), snapMinutes(29, 15), snapMinutes(7, 0), snapMinutes(7, 999)]).toEqual([10, 11, 10, 15, 30, 7, 0]);
    expect([hoursCrossed(50, 70), hoursCrossed(70, 50), hoursCrossed(10, 50), hoursCrossed(0, 185), hoursCrossed(5, -5)]).toEqual([1, 1, 0, 3, 1]);
  });

  it('the light on a hand moves from one facet to the other as it turns', () => {
    const up = facetLight(0), down = facetLight(180);
    expect(up.left).toBeGreaterThan(0.6);
    expect(up.right).toBe(0);
    expect(down.right).toBeGreaterThan(0.6);
    expect(down.left).toBe(0);
    // pointing at the lamp (top left) or away from it, neither facet faces it
    expect(facetLight(315)).toEqual({ left: 0, right: 0 });
    expect(facetLight(135)).toEqual({ left: 0, right: 0 });
    for (let d = 0; d < 360; d += 15) {
      const f = facetLight(d);
      expect(f.left * f.right).toBe(0);
      expect(Math.max(f.left, f.right)).toBeLessThanOrEqual(1);
    }
  });

  it('the crown: rolling up winds forward, the knurl rolls with it, a flick runs on and is capped', () => {
    expect(crownMinutes(-10)).toBe(9);
    expect(crownMinutes(10)).toBe(-9);
    expect(crownMinutes(-10, 110)).toBe(18);
    expect(crownRoll(0)).toBe(0);
    expect(crownRoll(1)).toBe(0.7);
    expect(crownRoll(4)).toBe(0.4);
    expect([flingMinutes(3), flingMinutes(-7)]).toEqual([0, 0]);
    expect(flingMinutes(100)).toBe((100 * FLING_TAU) / 1000);
    expect(flingMinutes(5000)).toBe(120);
    expect(flingMinutes(-5000)).toBe(-120);
  });

  it('angles round the dial and the shortest turn between two of them', () => {
    expect([angleOf(100, 100, 100, 0), angleOf(100, 100, 200, 100), angleOf(100, 100, 100, 200), angleOf(100, 100, 0, 100)]).toEqual([0, 90, 180, 270]);
    expect([turnBy(350, 10), turnBy(10, 350), turnBy(0, 180), turnBy(90, 45)]).toEqual([20, -20, 180, -45]);
  });
});

describe('18.11 watch crown element', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.11');
  });

  it('registers under 18.11 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.11'])).toEqual(['usa-watch-crown']);
    expect(customElements.get('mo-watch-crown')).toBeTruthy();
    expect(customElements.get('usa-watch-crown')).toBeTruthy();
  });

  it('draws the time: hands, day disc, reading and slider semantics', () => {
    const w = mount<any>('<mo-watch-crown value="15:00" label="Alarm"></mo-watch-crown>');
    const dial = q(w, '[role="slider"]');
    expect(dial.getAttribute('aria-label')).toBe('Alarm');
    expect(dial.getAttribute('aria-valuenow')).toBe('900');
    expect(dial.getAttribute('aria-valuetext')).toBe('3:00 PM');
    expect(dial.tabIndex).toBe(0);
    expect(rot(q(w, '.usa-wcr-hand.usa-wcr-m'))).toBe(0);
    expect(rot(q(w, '.usa-wcr-hand.usa-wcr-h'))).toBe(90);
    expect(rot(q(w, '.usa-wcr-disc'))).toBe(225 + 180);
    expect(q(w, '.usa-wcr-time').textContent).toBe('3:00');
    expect(q(w, '.usa-wcr-mer').textContent).toBe('PM');
    expect(q(w, '.usa-wcr-label').textContent).toBe('Alarm');
    expect(w.value).toBe('15:00');
    expect(w.minutes).toBe(900);
    const h24 = mount<any>('<mo-watch-crown value="19:42" clock="24"></mo-watch-crown>');
    expect(q(h24, '.usa-wcr-time').textContent).toBe('19:42');
    expect(q(h24, '.usa-wcr-mer').textContent).toBe('');
    expect(q(h24, '[role="slider"]').getAttribute('aria-valuetext')).toBe('19:42');
  });

  it('each watch has its own ids for its gradient, blur and window', () => {
    const a = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const b = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const ids = (el: Element) => [...el.querySelectorAll('[id]')].map((n) => n.id);
    expect(ids(a)).toHaveLength(3);
    expect(ids(a).filter((x) => ids(b).includes(x))).toEqual([]);
    for (const n of [...a.querySelectorAll('[clip-path], [filter], [fill^="url"]')]) {
      const ref = /url\(#([^)]+)\)/.exec(n.getAttribute('clip-path') || n.getAttribute('filter') || n.getAttribute('fill') || '')![1];
      expect(ids(a)).toContain(ref);
    }
  });

  it('keys: the crown comes out while you set, the time steps, and it seats on Enter with one change', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-watch-crown value="10:10"></mo-watch-crown>');
    const dial = q(w, '[role="slider"]');
    const root = q(w, '.usa-wcr');
    const input = events(w, 'input'), change = events(w, 'change');
    key(dial, 'ArrowUp');
    expect(root.hasAttribute('data-setting')).toBe(true);
    expect(q(w, '.usa-wcr-watch').style.getPropertyValue('--pull')).toBe('1');
    key(dial, 'ArrowUp', { shiftKey: true });
    key(dial, 'PageUp');
    expect(input.at(-1)).toEqual({ value: '11:21', minutes: 681 });
    expect(change).toEqual([]);
    key(dial, 'Enter');
    expect(root.hasAttribute('data-setting')).toBe(false);
    expect(change).toEqual([{ value: '11:21', minutes: 681 }]);
    expect(q(w, 'output').textContent).toBe('Set to 11:21 AM');
    key(dial, 'ArrowDown');
    vi.advanceTimersByTime(800);
    expect(change.at(-1)).toEqual({ value: '11:20', minutes: 680 });
    key(dial, 'End');
    key(dial, 'Enter');
    expect(change.at(-1)).toEqual({ value: '23:59', minutes: 1439 });
    key(dial, 'Home');
    key(dial, 'Enter');
    expect(w.value).toBe('00:00');
  });

  it('the crown out and back with no new time sends no change', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-watch-crown value="08:00"></mo-watch-crown>');
    const change = events(w, 'change');
    const crown = q(w, '.usa-wcr-crown');
    pointer(crown, 'pointerdown', 0, 100);
    expect(q(w, '.usa-wcr').hasAttribute('data-setting')).toBe(true);
    pointer(crown, 'pointerup', 0, 100);
    vi.advanceTimersByTime(300);
    expect(q(w, '.usa-wcr').hasAttribute('data-setting')).toBe(false);
    expect(change).toEqual([]);
  });

  it('rolling the crown up sets the time forward, through the hours, and the step rounds it', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-watch-crown value="10:50" step="5"></mo-watch-crown>');
    const crown = q(w, '.usa-wcr-crown');
    const change = events(w, 'change');
    pointer(crown, 'pointerdown', 0, 200);
    pointer(crown, 'pointermove', 0, 180); // 18 minutes on
    expect(q(w, '.usa-wcr-time').textContent).toBe('11:08');
    pointer(crown, 'pointerup', 0, 180);
    vi.advanceTimersByTime(300);
    expect(change).toEqual([{ value: '11:10', minutes: 670 }]);
    expect(rot(q(w, '.usa-wcr-hand.usa-wcr-m'))).toBe(60);
    pointer(crown, 'pointerdown', 0, 200);
    pointer(crown, 'pointermove', 0, 400); // back 180 minutes
    pointer(crown, 'pointerup', 0, 400);
    vi.advanceTimersByTime(300);
    expect(w.value).toBe('08:10');
  });

  it('turning the hands round the dial keeps where you took hold and carries on past 12', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-watch-crown value="09:50"></mo-watch-crown>');
    const dial = q(w, '[role="slider"]');
    box(q(w, '.usa-wcr-svg'), 200, 200);
    pointer(dial, 'pointerdown', 200, 100); // took hold at 3 o'clock: nothing jumps
    expect(w.value).toBe('09:50');
    pointer(dial, 'pointermove', 100, 200); // a quarter turn: 15 minutes
    pointer(dial, 'pointermove', 0, 100); // another quarter: past the hour
    pointer(dial, 'pointerup', 0, 100);
    vi.advanceTimersByTime(300);
    expect(w.value).toBe('10:20');
  });

  it('the wheel sets the time and seats the crown a moment after', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-watch-crown value="06:00"></mo-watch-crown>');
    const change = events(w, 'change');
    q(w, '.usa-wcr-watch').dispatchEvent(new WheelEvent('wheel', { deltaY: -60, bubbles: true, cancelable: true }));
    expect(q(w, '.usa-wcr').hasAttribute('data-setting')).toBe(true);
    vi.advanceTimersByTime(500);
    expect(change).toEqual([{ value: '06:10', minutes: 370 }]);
  });

  it('value and minutes set from code turn the hands without a change event', () => {
    const w = mount<any>('<mo-watch-crown value="10:10"></mo-watch-crown>');
    const change = events(w, 'change');
    w.value = '21:15';
    expect(q(w, '.usa-wcr-time').textContent).toBe('9:15');
    expect(q(w, '[role="slider"]').getAttribute('aria-valuetext')).toBe('9:15 PM');
    w.minutes = 5;
    expect(w.value).toBe('00:05');
    w.setAttribute('value', '13:30');
    expect(w.minutes).toBe(810);
    w.value = 'later';
    expect(w.value).toBe('13:30');
    expect(change).toEqual([]);
    expect(w.querySelectorAll('.usa-wcr')).toHaveLength(1);
  });

  it('disabled: no focus, no pointer, no keys', () => {
    const w = mount<any>('<mo-watch-crown value="10:10" disabled></mo-watch-crown>');
    const dial = q(w, '[role="slider"]');
    expect(dial.tabIndex).toBe(-1);
    expect(dial.getAttribute('aria-disabled')).toBe('true');
    key(dial, 'ArrowUp');
    pointer(q(w, '.usa-wcr-crown'), 'pointerdown', 0, 0);
    expect(q(w, '.usa-wcr').hasAttribute('data-setting')).toBe(false);
    expect(w.value).toBe('10:10');
  });

  it('cleans up when removed and builds once when put back', () => {
    const w = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const parent = w.parentElement!;
    w.remove();
    expect(w.children.length).toBe(0);
    parent.append(w);
    expect(w.querySelectorAll('.usa-wcr')).toHaveLength(1);
  });
});

describe('18.11 watch crown on the 18 feel', () => {
  it('at rest only the crystal breathes, in light, while on screen', () => {
    installComponentMocks();
    defineWidgets('18.11');
    const w = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const crystal = w.querySelector('.usa-wcr-crystal')!;
    fireAll([crystal, w], true);
    expect(crystal.getAttribute(REST_FEEL_ATTR)).toBe('glow');
    fireAll([crystal, w], false);
    expect(crystal.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    expect(w.querySelectorAll(`[${REST_FEEL_ATTR}]`)).toHaveLength(0);
  });

  it('reduced motion and the 17 era add no breath', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.11');
    const a = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const c = a.querySelector('.usa-wcr-crystal')!;
    fireAll([c, a], true);
    expect(c.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    installComponentMocks();
    document.documentElement.setAttribute('data-mo-era', '17');
    const b = mount<HTMLElement>('<mo-watch-crown></mo-watch-crown>');
    const d = b.querySelector('.usa-wcr-crystal')!;
    fireAll([d, b], true);
    expect(d.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('the CSS: the glint only on seating, the breath ±3 % of light, reduced motion stops the glint', () => {
    const css = read('src/components/widgets/watch-crown-18.css');
    expect(css).toContain('.usa-wcr[data-seat] .usa-wcr-crystal::after {animation:usa-wcr-glint');
    expect(css).toMatch(/@keyframes usa-wcr-rest \{0%,100% \{opacity:calc\(1 - \.06 \* var\(--mo-rest-depth, 1\)\)/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.usa-wcr-crystal::after \{animation:none !important\}/);
    expect(css).not.toMatch(/#(?:8b5cf6|a855f7|7c3aed)/i); // no purple
  });
});

describe('18.11 catalog, page and docs', () => {
  it('the catalog entry and the release list', () => {
    expect(cat.map((c: any) => c.tag)).toEqual(['usa-watch-crown']);
    expect(cat[0].since).toBe('18.11');
    expect(cat[0].entry).toBe('widgets');
    expect(RELEASE_COMPONENTS.some((c: any) => c.tag === 'usa-watch-crown')).toBe(true);
  });

  it('the page loads only its own part, and the bar is written down', () => {
    const page = read('showcase/watch-crown.html');
    expect(page).toContain("from '../dist/widgets/watch-crown.js'");
    expect(page).not.toContain('dist/components/widgets.js');
    expect(page).toContain('<mo-watch-crown');
    const spec = read('docs/design-spec.md');
    expect(spec).toContain('## The bar');
    expect(read('docs/watch-crown.md')).toContain('<mo-watch-crown');
  });
});
