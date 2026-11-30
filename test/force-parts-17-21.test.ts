import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import { scatterColumns, repelOffset, shockKick, settleStep, bodyAtRest, scatterTilt, SCATTER_MAX_COLUMNS } from '../src/components/widgets/force-kit-21';
import { components as cat } from '../showcase/catalog/force.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['scatter-field'];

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
const read = (f: string) => readFileSync(f, 'utf8');
const FIELD = '<mo-scatter-field columns="3" label="Apps"><span>✉️</span><a href="#maps">🗺️</a><button type="button">🎵</button><span>🖼️</span></mo-scatter-field>';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.21 force helpers', () => {
  it('scatterColumns uses a positive columns value, else a near-square grid, capped', () => {
    expect(scatterColumns(12, 4)).toBe(4);
    expect(scatterColumns(12, 2.9)).toBe(2);
    expect(scatterColumns(9)).toBe(3);
    expect(scatterColumns(10)).toBe(4);
    expect(scatterColumns(1)).toBe(1);
    expect(scatterColumns(0, 0)).toBe(1);
    expect(scatterColumns(NaN, NaN)).toBe(1);
    expect(scatterColumns(5, 99)).toBe(SCATTER_MAX_COLUMNS);
    expect(scatterColumns(10_000)).toBe(SCATTER_MAX_COLUMNS);
  });

  it('repelOffset pushes straight away from the pointer, hardest close to it and not at all from the radius on', () => {
    const near = repelOffset(10, 0, 100, 1);
    const far = repelOffset(60, 0, 100, 1);
    expect(near.x).toBeGreaterThan(far.x);
    expect(near.y).toBe(0);
    expect(far.x).toBeGreaterThan(0);
    expect(repelOffset(-30, 40, 100, 1).x).toBeLessThan(0); // away, to the left and down
    expect(repelOffset(-30, 40, 100, 1).y).toBeGreaterThan(0);
    expect(repelOffset(100, 0, 100, 1)).toEqual({ x: 0, y: 0 });
    expect(repelOffset(150, 0, 100, 1)).toEqual({ x: 0, y: 0 });
    // the push never exceeds 0.6 × radius × strength, and strength is clamped to 0–3
    expect(Math.hypot(repelOffset(0.001, 0, 100, 1).x, 0)).toBeLessThanOrEqual(60);
    expect(repelOffset(0, 0, 100, 1)).toEqual({ x: 0, y: -60 }); // right under the pointer: pushed up
    expect(repelOffset(0, 0, 100, 9).y).toBe(-180);
    expect(repelOffset(10, 0, 100, 0)).toEqual({ x: 0, y: 0 });
    expect(repelOffset(10, 0, 0, 1)).toEqual({ x: 0, y: 0 });
    expect(repelOffset(NaN, NaN, NaN, NaN)).toEqual({ x: 0, y: 0 });
    // doubling the strength doubles the push
    expect(repelOffset(20, 0, 100, 2).x).toBeCloseTo(2 * repelOffset(20, 0, 100, 1).x, 9);
  });

  it('shockKick throws items outward, fastest next to the tap, nothing past the reach', () => {
    expect(shockKick(0, 0, 200, 1)).toEqual({ x: 0, y: -1800 });
    const a = shockKick(50, 0, 200, 1);
    const b = shockKick(150, 0, 200, 1);
    expect(a.x).toBeGreaterThan(b.x);
    expect(a.x).toBeCloseTo(1350, 6);
    expect(shockKick(0, -100, 200, 1).y).toBeCloseTo(-900, 6);
    expect(shockKick(200, 0, 200, 1)).toEqual({ x: 0, y: 0 });
    expect(shockKick(50, 0, 200, 0)).toEqual({ x: 0, y: 0 });
    expect(shockKick(50, 0, 200, 5).x).toBeCloseTo(3 * 1350, 6); // power capped at 3
  });

  it('settleStep pulls a body home on a damped spring and stays stable over long frames', () => {
    let b = { x: 40, y: -30, vx: 0, vy: 0 };
    let maxOver = 0;
    for (let i = 0; i < 120; i++) {
      b = settleStep(b, 0, 0, 16);
      if (b.x < 0) maxOver = Math.max(maxOver, -b.x);
    }
    expect(bodyAtRest(b)).toBe(true);
    expect(maxOver).toBeGreaterThan(0); // a soft overshoot
    expect(maxOver).toBeLessThan(40 * 0.3);
    // a very long frame is clamped and sub-stepped: no explosion
    const big = settleStep({ x: 50, y: 0, vx: 4000, vy: 0 }, 0, 0, 5000);
    expect(Math.abs(big.x)).toBeLessThan(200);
    expect(Number.isFinite(big.vx)).toBe(true);
    // towards a moving goal, and a zero-length frame changes nothing
    expect(settleStep({ x: 0, y: 0, vx: 0, vy: 0 }, 30, 0, 16).x).toBeGreaterThan(0);
    expect(settleStep({ x: 5, y: 6, vx: 7, vy: 8 }, 0, 0, 0)).toEqual({ x: 5, y: 6, vx: 7, vy: 8 });
    expect(settleStep({ x: NaN, y: NaN, vx: NaN, vy: NaN }, NaN, NaN, NaN)).toEqual({ x: 0, y: 0, vx: 0, vy: 0 });
  });

  it('bodyAtRest and scatterTilt', () => {
    expect(bodyAtRest({ x: 0.1, y: -0.1, vx: 1, vy: 1 })).toBe(true);
    expect(bodyAtRest({ x: 0.5, y: 0, vx: 0, vy: 0 })).toBe(false);
    expect(bodyAtRest({ x: 0, y: 0, vx: 3, vy: 0 })).toBe(false);
    expect(bodyAtRest({ x: 10, y: 5, vx: 0, vy: 0 }, 10, 5)).toBe(true);
    expect(scatterTilt(10)).toBeCloseTo(2.2, 9);
    expect(scatterTilt(500)).toBe(18);
    expect(scatterTilt(-500)).toBe(-18);
    expect(scatterTilt(NaN)).toBe(0);
  });
});

describe('17.21 force parts', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.21');
  });

  it('registers the field under 17.21 with mo-* and usa-* names', () => {
    // 17.21 also holds the parts inspired by posts on X (test/inspired-parts-17-21.test.ts checks the whole group)
    for (const t of TAGS) expect(Object.keys(WIDGETS['17.21'])).toContain(`usa-${t}`);
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists the part in the catalog, the Store, the demo page, the home page links, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    for (const c of cat as any[]) expect(c.since).toBe('17.21');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const name of TAGS) expect(store.has(name), name).toBe(true);
    const page = read('showcase/force.html');
    for (const name of TAGS) expect(page).toContain(`<mo-${name}`);
    expect(page).toContain("defineWidgets('17.21')");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(read('showcase/index.html')).toContain('./force.html');
    const doc = read('docs/force-parts-17-21.md');
    for (const name of TAGS) expect(doc).toContain(`mo-${name}`);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/force.html');
    expect(read('CHANGELOG.md')).toContain('17.21 force parts');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-scatter-field');
  });

  it('lays each child out as an item in a labelled, focusable group, keeping links and buttons', () => {
    const el = mount<any>(FIELD);
    const root = el.querySelector('.usa-scatter') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Apps');
    expect(root.tabIndex).toBe(0);
    expect(root.style.getPropertyValue('--usa-scatter-cols')).toBe('3');
    const items = root.querySelectorAll('.usa-scatter-item');
    expect(items.length).toBe(4);
    expect(root.querySelector('a[href="#maps"]')).toBeTruthy();
    expect(root.querySelector('button')).toBeTruthy();
    // no columns: a near-square grid; plain drops the tile
    const auto = mount<any>('<mo-scatter-field plain><i>a</i><i>b</i><i>c</i><i>d</i><i>e</i></mo-scatter-field>');
    const r2 = auto.querySelector('.usa-scatter') as HTMLElement;
    expect(r2.style.getPropertyValue('--usa-scatter-cols')).toBe('3');
    expect(r2.hasAttribute('data-plain')).toBe(true);
    expect(r2.getAttribute('aria-label')).toBe('Scatter field');
  });

  it('a tap, Enter / Space on the field and scatter() fire usa:scatter; Enter on an item does not scatter twice', () => {
    const el = mount<any>(FIELD);
    const root = el.querySelector('.usa-scatter') as HTMLElement;
    const got = events(el, 'scatter');
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 30, clientY: 12, detail: 1 }));
    expect(got).toEqual([{ x: 30, y: 12 }]);
    key(root, 'Enter');
    key(root, ' ');
    expect(got.length).toBe(3);
    expect(got[1]).toEqual({ x: 0, y: 0 }); // jsdom has no layout: the centre of a 0 × 0 field
    key(root.querySelector('button')!, 'Enter'); // the item's own key press is not the field's
    expect(got.length).toBe(3);
    key(root, 'a');
    expect(got.length).toBe(3);
    el.scatter(5, 7);
    expect(got[3]).toEqual({ x: 5, y: 7 });
    el.scatter();
    expect(got.length).toBe(5);
    // every event bubbles, is composed and carries an object
    let seen: CustomEvent | undefined;
    document.addEventListener('usa:scatter', (e) => (seen = e as CustomEvent), { once: true });
    el.scatter(1, 2);
    expect(seen?.bubbles).toBe(true);
    expect(seen?.composed).toBe(true);
  });

  it('remounts on an attribute change without losing or duplicating its items', () => {
    const el = mount<any>(FIELD);
    const before = el.querySelectorAll('.usa-scatter-item').length;
    el.setAttribute('columns', '2');
    el.setAttribute('label', 'Tools');
    expect(el.querySelectorAll('.usa-scatter').length).toBe(1);
    expect(el.querySelectorAll('.usa-scatter-item').length).toBe(before);
    expect((el.querySelector('.usa-scatter') as HTMLElement).style.getPropertyValue('--usa-scatter-cols')).toBe('2');
    expect(el.querySelector('.usa-scatter')!.getAttribute('aria-label')).toBe('Tools');
    el.remove();
    document.body.append(el);
    expect(el.querySelectorAll('.usa-scatter-item').length).toBe(before);
    expect(el.textContent).toContain('🗺️');
  });

  it('remounts every catalog example cleanly', () => {
    for (const c of cat as any[]) {
      const box = document.createElement('div');
      box.innerHTML = c.usage;
      document.body.append(box);
      const el = box.querySelector(`mo-${c.id}`) as HTMLElement;
      expect(el, c.id).toBeTruthy();
      const count = el.querySelectorAll('*').length;
      const text = el.textContent;
      el.remove();
      box.prepend(el);
      expect(el.querySelectorAll('*').length, c.id).toBe(count);
      expect(el.textContent, c.id).toBe(text);
      box.remove();
    }
  });

  it('keeps the items still under reduced motion', async () => {
    const el = mount<any>(FIELD);
    const root = el.querySelector('.usa-scatter') as HTMLElement;
    root.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 2, clientY: 2 }));
    el.scatter(0, 0);
    await new Promise((r) => setTimeout(r, 60));
    for (const it of root.querySelectorAll<HTMLElement>('.usa-scatter-item')) expect(it.style.transform).toBe('');
  });
});

describe('17.21 force parts in motion', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: false });
    defineWidgets('17.21');
  });

  it('a shock wave moves the items, which then settle back home', async () => {
    const el = mount<any>(FIELD);
    const root = el.querySelector('.usa-scatter') as HTMLElement;
    const items = [...root.querySelectorAll<HTMLElement>('.usa-scatter-item')];
    // jsdom has no layout: every home is (0, 0); a shock from (-10, 0) throws them to the right
    el.scatter(-10, 0);
    await vi.waitFor(() => expect(items.some((it) => /translate\(/.test(it.style.transform))).toBe(true), { timeout: 2000, interval: 16 });
    await vi.waitFor(() => expect(items.every((it) => it.style.transform === '')).toBe(true), { timeout: 6000, interval: 50 });
  });
});
