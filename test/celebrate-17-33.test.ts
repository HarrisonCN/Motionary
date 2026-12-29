import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  burstPlan, clampSteps, clampValue, CONFETTI_COLORS, DEFAULT_LEVELS, dotLook, launchPiece, levelFor, parseColors,
  parseLevels, pieceAlpha, pieceDone, rainPiece, seeded, stepPiece,
} from '../src/components/widgets/celebrate-kit-33';
import { components as cat } from '../showcase/catalog/celebrate.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const read = (f: string) => readFileSync(f, 'utf8');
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
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const pointer = (type: string, clientX: number) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY: 0, button: 0 });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.33 celebrate helpers', () => {
  it('levels, colours, steps and values fall back to their defaults', () => {
    expect(parseLevels('')).toEqual(DEFAULT_LEVELS);
    expect(parseLevels(' a | |b|c ')).toEqual(['a', 'b', 'c']);
    expect(parseColors(null)).toEqual(CONFETTI_COLORS);
    expect(parseColors('#fff, red  blue')).toEqual(['#fff', 'red', 'blue']);
    expect([clampSteps(20), clampSteps(2), clampSteps(99), clampSteps(NaN), clampSteps(7.6)]).toEqual([20, 5, 30, 20, 8]);
    expect([clampValue(0, 20), clampValue(25, 20), clampValue(4.4, 20), clampValue(NaN, 20)]).toEqual([1, 20, 4, 3]);
  });

  it('the word for a value: equal bands, the last word only at the top', () => {
    const words = DEFAULT_LEVELS;
    expect([1, 3, 5, 6, 10, 11, 15, 16, 19, 20].map((v) => levelFor(v, 20, words))).toEqual([
      'Subtle', 'Subtle', 'Subtle', 'Cheerful', 'Cheerful', 'Party', 'Party', 'Wild', 'Wild', 'Maximum',
    ]);
    expect(levelFor(4, 8, ['a', 'b', 'c'])).toBe('a');
    expect(levelFor(5, 8, ['a', 'b', 'c'])).toBe('b');
    expect(levelFor(8, 8, ['a', 'b', 'c'])).toBe('c');
    expect(levelFor(3, 8, ['only'])).toBe('only');
  });

  it('the throw grows with the value, and only the top steps rain over the screen', () => {
    const low = burstPlan(1, 20);
    const mid = burstPlan(10, 20);
    const top = burstPlan(20, 20);
    expect(low).toEqual({ burst: 10, rain: 0, speed: 520, spread: 50 });
    expect(mid.burst).toBeGreaterThan(low.burst);
    expect(mid.rain).toBe(0);
    expect(top.burst).toBe(480);
    expect(top.rain).toBe(1100);
    expect(top.speed).toBeGreaterThan(mid.speed);
    for (let v = 2; v <= 20; v++) expect(burstPlan(v, 20).burst).toBeGreaterThanOrEqual(burstPlan(v - 1, 20).burst);
  });

  it('a dot looks the same every time for its index', () => {
    expect(dotLook(4, CONFETTI_COLORS)).toEqual(dotLook(4, CONFETTI_COLORS));
    expect(dotLook(2, CONFETTI_COLORS).shape).toBe('dot');
    expect(dotLook(9, ['#111', '#222']).color).toBe('#222');
    for (let i = 0; i < 30; i++) expect(Math.abs(dotLook(i, CONFETTI_COLORS).tilt)).toBeLessThanOrEqual(30);
  });

  it('pieces fly up, slow down, fall like paper and fade out', () => {
    const rand = seeded(42);
    const p = launchPiece(rand, 200, 400, 1400, 60, ['#000']);
    expect(p.vy).toBeLessThan(0);
    expect(p.color).toBe('#000');
    let top = p.y;
    for (let i = 0; i < 40; i++) top = Math.min(top, stepPiece(p, 1 / 60).y);
    expect(top).toBeLessThan(400);
    for (let i = 0; i < 200; i++) stepPiece(p, 1 / 60);
    expect(p.vy).toBeGreaterThan(0);
    expect(p.vy).toBeLessThan(320);
    expect(pieceAlpha({ ...p, age: 0, life: 5 })).toBe(1);
    expect(pieceAlpha({ ...p, age: 4.7, life: 5 })).toBeCloseTo(0.5);
    expect(pieceDone({ ...p, age: 6, life: 5 }, 800)).toBe(true);
    expect(pieceDone({ ...p, age: 0, y: 900 }, 800)).toBe(true);
    const r = rainPiece(seeded(1), 1000, CONFETTI_COLORS);
    expect(r.y).toBeLessThan(0);
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x).toBeLessThanOrEqual(1000);
    const still = { ...launchPiece(seeded(3), 10, 10, 500, 40, CONFETTI_COLORS), still: true, vx: 0, vy: 0 };
    const at = [still.x, still.y, still.rot];
    stepPiece(still, 0.05);
    expect([still.x, still.y, still.rot]).toEqual(at);
    expect(still.age).toBeCloseTo(0.05);
  });
});

describe('17.33 <mo-celebrate>', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.33');
  });

  it('registers under 17.33 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.33'])).toContain('usa-celebrate');
    expect(customElements.get('mo-celebrate')).toBeTruthy();
    expect(customElements.get('usa-celebrate')).toBeTruthy();
  });

  it('draws a slider row of dots, the word and a real button', () => {
    const el = mount<any>('<mo-celebrate value="4" levels="a|b|c|d|e"></mo-celebrate>');
    const row = el.querySelector('[role="slider"]')!;
    expect(row.getAttribute('aria-valuenow')).toBe('4');
    expect(row.getAttribute('aria-valuemax')).toBe('20');
    expect(row.getAttribute('aria-valuetext')).toBe('4 of 20, a');
    expect(el.querySelectorAll('.usa-cel-dot')).toHaveLength(20);
    expect(el.querySelectorAll('.usa-cel-dot[data-on]')).toHaveLength(4);
    expect(el.querySelector('.usa-cel-dot[data-head]')).toBe(el.querySelectorAll('.usa-cel-dot')[3]);
    expect(el.querySelector('.usa-cel-level')!.textContent).toBe('a');
    expect(el.querySelector('button.usa-cel-go')!.textContent).toBe('Celebrate');
    expect(el.value).toBe(4);
    expect(el.level).toBe('a');
  });

  it('arrow, Page, Home and End keys move it and fire input and change', () => {
    const el = mount<any>('<mo-celebrate value="4"></mo-celebrate>');
    const row = el.querySelector('[role="slider"]')!;
    const input = events(el, 'input');
    const change = events(el, 'change');
    key(row, 'ArrowRight');
    expect(el.value).toBe(5);
    key(row, 'End');
    expect(el.value).toBe(20);
    expect(el.level).toBe('Maximum');
    key(row, 'ArrowUp');
    expect(el.value).toBe(20);
    key(row, 'PageDown');
    expect(el.value).toBe(15);
    key(row, 'Home');
    expect(el.value).toBe(1);
    expect(input.map((d) => d.value)).toEqual([5, 20, 15, 1]);
    expect(change.map((d) => d.value)).toEqual([5, 20, 15, 1]);
    expect(change[1]).toEqual({ value: 20, level: 'Maximum' });
  });

  it('a press on the row jumps there and a drag follows; change fires once on release', () => {
    const el = mount<any>('<mo-celebrate value="2" steps="10"></mo-celebrate>');
    const row = el.querySelector('[role="slider"]') as HTMLElement;
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 90, bottom: 20, width: 90, height: 20, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
    const change = events(el, 'change');
    row.dispatchEvent(pointer('pointerdown', 45));
    expect(el.value).toBe(6);
    row.dispatchEvent(pointer('pointermove', 90));
    expect(el.value).toBe(10);
    expect(change).toHaveLength(0);
    row.dispatchEvent(pointer('pointerup', 90));
    expect(change).toEqual([{ value: 10, level: 'Maximum' }]);
  });

  it('the value property and attribute move it in place; disabled locks it', () => {
    const el = mount<any>('<mo-celebrate value="3"></mo-celebrate>');
    const row = el.querySelector('[role="slider"]')!;
    el.value = 12;
    expect(row.getAttribute('aria-valuenow')).toBe('12');
    expect(el.querySelector('[role="slider"]')).toBe(row);
    el.setAttribute('value', '7');
    expect(el.value).toBe(7);
    el.value = 99;
    expect(el.value).toBe(20);
    const off = mount<any>('<mo-celebrate disabled value="3"></mo-celebrate>');
    const offRow = off.querySelector('[role="slider"]')!;
    expect(offRow.getAttribute('aria-disabled')).toBe('true');
    key(offRow, 'End');
    expect(off.value).toBe(3);
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    expect(off.celebrate()).toBe(0);
  });

  it('Celebrate fires usa:celebrate; with no canvas (jsdom) it throws nothing and adds nothing to the page', () => {
    const el = mount<any>('<mo-celebrate value="20"></mo-celebrate>');
    const got = events(el, 'celebrate');
    (el.querySelector('button') as HTMLButtonElement).click();
    expect(got).toEqual([{ value: 20, level: 'Maximum', pieces: 0 }]);
    expect(document.querySelector('.usa-cel-sky')).toBeNull();
    expect(el.celebrate()).toBe(0);
  });

  it('steps, labels and colours come from attributes, and a remount is clean', () => {
    const el = mount<any>('<mo-celebrate steps="8" value="3" label="力度" button-label="撒花" colors="#111 #222"></mo-celebrate>');
    expect(el.querySelectorAll('.usa-cel-dot')).toHaveLength(8);
    expect(el.querySelector('.usa-cel-label')!.textContent).toBe('力度');
    expect(el.querySelector('button')!.textContent).toBe('撒花');
    expect((el.querySelectorAll('.usa-cel-dot')[1] as HTMLElement).style.getPropertyValue('--c')).toBe('#222');
    el.setAttribute('steps', '12');
    expect(el.querySelectorAll('.usa-cel')).toHaveLength(1);
    expect(el.querySelectorAll('.usa-cel-dot')).toHaveLength(12);
    el.remove();
    expect(el.querySelector('.usa-cel')).toBeNull();
  });
});

describe('17.33 celebrate: catalog, demo page and docs', () => {
  it('is in the catalog and the component store, credits its source and has a demo page and docs', () => {
    expect(cat.map((c: any) => c.id)).toEqual(['celebrate']);
    const [c] = cat as any[];
    expect(c.since).toBe('17.33');
    expect(c.inspiration[0].url).toBe('https://x.com/guanmo_ai/status/2130897799508029538');
    expect((RELEASE_COMPONENTS as any[]).some((r) => r.id === 'celebrate')).toBe(true);
    const page = read('showcase/celebrate.html');
    expect(page).toContain('<mo-celebrate');
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    for (const p of c.inspiration) expect(page).toContain(p.url);
    for (const a of page.match(/<a href="https:\/\/x\.com[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    const doc = read('docs/celebrate.md');
    for (const p of c.inspiration) expect(doc).toContain(p.url);
    expect(read('docs/components/usa-celebrate.md')).toContain('mo-celebrate');
    expect(read('CHANGELOG.md')).toContain('17.33 celebrate');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.33')");
  });
});
