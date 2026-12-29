import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  ASCII_RAMP, parseRamp, charFor, asciiRows, hash01, sceneLuma, printState, printHead, asciiFrame, pixelLuma, PRINT_TAIL_ROWS,
  bayerMatrix, bayerAt, ditherPick, parseColorList, parseRgb, gradientAt, DITHER_COLORS, parseGlowState, envelope, glowLook,
  readProgress, sectionInView, percentText, slideFocus, dotGrow, nearestIndex, fillLabel,
} from '../src/components/widgets/inspired-kit-21';
import { components as cat } from '../showcase/catalog/inspired.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';
import { fireAll } from './setup';

const TAGS = ['ascii-print', 'dither-gradient', 'flashlight-tabs', 'edge-glow', 'contents-island', 'stretch-dots'];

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
const frames = () => new Promise((r) => setTimeout(r, 60));
const rect = (top: number, height = 30) => () => ({ top, height, bottom: top + height, left: 0, right: 300, width: 300, x: 0, y: top, toJSON() {} }) as DOMRect;

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.21 ascii helpers', () => {
  it('parseRamp keeps 2 to 70 distinct characters in order and charFor maps brightness onto it', () => {
    expect(parseRamp(' .oO@')).toBe(' .oO@');
    expect(parseRamp('aab\nb c')).toBe('ab c');
    expect(parseRamp('x')).toBe(ASCII_RAMP);
    expect(parseRamp(null)).toBe(ASCII_RAMP);
    expect(parseRamp('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-=+[]{}')).toHaveLength(70);
    expect(charFor(0)).toBe(' ');
    expect(charFor(1)).toBe('@');
    expect(charFor(0.5, ' .:')).toBe('.');
    expect(charFor(NaN)).toBe(' ');
    expect(charFor(9)).toBe('@');
  });

  it('asciiRows keeps the source shape for a monospace cell and stays in range', () => {
    expect(asciiRows(64, 1)).toBe(38);
    expect(asciiRows(100, 0.5)).toBe(30);
    expect(asciiRows(64, 0.01)).toBe(4);
    expect(asciiRows(160, 20)).toBe(200);
    expect(asciiRows(NaN, NaN)).toBe(38);
  });

  it('printState lays characters down left to right, line by line, with a flickering tail', () => {
    expect(printState(0, 0, 0, 10, 10)).toBe(0);
    expect(printState(9, 9, 1, 10, 10)).toBe(2);
    // halfway: the head is on line 6 of 10 (12 lines of travel with the tail)
    expect(printState(0, 0, 0.5, 10, 10)).toBe(2);
    expect(printState(5, 0, 0.5, 10, 10)).toBe(1);
    expect(printState(5, 9, 0.5, 10, 10)).toBe(1);
    expect(printState(6, 0, 0.5, 10, 10)).toBe(0);
    expect(printState(3, 9, 0.5, 10, 10)).toBe(2);
    expect(PRINT_TAIL_ROWS).toBe(2);
    expect(printHead(0, 10)).toBe(0);
    expect(printHead(0.5, 10)).toBeCloseTo(0.6);
    expect(printHead(1, 10)).toBe(1);
  });

  it('asciiFrame draws a grid of the ramp, blank before the print and settled after it', () => {
    const flat = asciiFrame(() => 1, 8, 3);
    expect(flat.split('\n')).toEqual(['@@@@@@@@', '@@@@@@@@', '@@@@@@@@']);
    expect(asciiFrame(() => 1, 8, 3, ASCII_RAMP, 1, 0, true)).toBe(['        ', '        ', '        '].join('\n'));
    expect(asciiFrame(() => 1, 6, 2, ASCII_RAMP, 0).replace(/\n/g, '')).toBe(' '.repeat(12));
    const mid = asciiFrame(() => 0.5, 10, 10, ASCII_RAMP, 0.5, 3);
    const lines = mid.split('\n');
    expect(lines).toHaveLength(10);
    expect(lines[0]).toBe(charFor(0.5).repeat(10));
    expect(lines[9]).toBe(' '.repeat(10));
    // the flickering tail uses the ramp's visible characters only, and the same seed gives the same frame
    for (const ch of lines[5]) expect(ASCII_RAMP.slice(1)).toContain(ch);
    expect(asciiFrame(() => 0.5, 10, 10, ASCII_RAMP, 0.5, 3)).toBe(mid);
    expect(hash01(42)).toBe(hash01(42));
    expect(hash01(42)).not.toBe(hash01(43));
    expect(hash01(7)).toBeGreaterThanOrEqual(0);
    expect(hash01(7)).toBeLessThan(1);
  });

  it('the built-in scenes stay in range and the orb is lit in the middle, dark outside', () => {
    for (const scene of ['orb', 'waves', 'nope'])
      for (const [u, v, t] of [[0, 0, 0], [0.5, 0.5, 1], [1, 0.3, 4], [0.2, 0.9, 12]]) {
        const l = sceneLuma(scene, u, v, t);
        expect(l, `${scene} ${u} ${v}`).toBeGreaterThanOrEqual(0);
        expect(l, `${scene} ${u} ${v}`).toBeLessThanOrEqual(1);
      }
    expect(sceneLuma('orb', 0.5, 0.5, 0)).toBeGreaterThan(0.3);
    expect(sceneLuma('orb', 0.02, 0.02, 0)).toBeLessThan(0.06);
    // the light moves round the orb
    expect(sceneLuma('orb', 0.3, 0.5, 0)).not.toBeCloseTo(sceneLuma('orb', 0.3, 0.5, 2.5), 2);
    expect(pixelLuma(255, 255, 255)).toBe(1);
    expect(pixelLuma(0, 0, 0)).toBe(0);
    expect(pixelLuma(255, 255, 255, 0)).toBe(0);
    expect(pixelLuma(0, 255, 0)).toBeCloseTo(0.7152);
  });
});

describe('17.21 dither helpers', () => {
  it('bayerMatrix builds the 2, 4 and 8 ordered-dither matrices with evenly spread thresholds', () => {
    expect(bayerMatrix(2)).toEqual([0.125, 0.625, 0.875, 0.375]);
    for (const n of [2, 4, 8]) {
      const m = bayerMatrix(n);
      expect(m).toHaveLength(n * n);
      expect([...m].sort((a, b) => a - b)).toEqual(Array.from({ length: n * n }, (_, k) => (k + 0.5) / (n * n)));
    }
    expect(bayerMatrix(4).slice(0, 4)).toEqual([0.5, 8.5, 2.5, 10.5].map((v) => v / 16));
    expect(bayerMatrix(3)).toHaveLength(4);
    expect(bayerMatrix(99)).toHaveLength(64);
    expect(bayerAt(0, 0, 2)).toBe(0.125);
    expect(bayerAt(3, 2, 2)).toBe(0.625);
    expect(bayerAt(-1, -1, 2)).toBe(0.375);
  });

  it('ditherPick mixes two neighbouring colours in proportion to the remainder', () => {
    expect(ditherPick(0, 4, 0.5)).toBe(0);
    expect(ditherPick(1, 4, 0.5)).toBe(3);
    expect(ditherPick(0.5, 3, 0.99)).toBe(1);
    expect(ditherPick(0.25, 3, 0.4)).toBe(1);
    expect(ditherPick(0.25, 3, 0.6)).toBe(0);
    expect(ditherPick(0.7, 1, 0.1)).toBe(0);
    // over a whole 4 × 4 tile, a quarter of the way between two colours, a quarter of the pixels take the next one
    const m = bayerMatrix(4);
    expect(m.filter((th) => ditherPick(0.25, 2, th) === 1)).toHaveLength(4);
  });

  it('parseColorList splits on commas outside parentheses and parseRgb reads hex and rgb()', () => {
    expect(parseColorList('#000, rgb(1, 2, 3), hsl(0 0% 50%)')).toEqual(['#000', 'rgb(1, 2, 3)', 'hsl(0 0% 50%)']);
    expect(parseColorList('#fff')).toEqual(DITHER_COLORS);
    expect(parseColorList(null, ['a', 'b'])).toEqual(['a', 'b']);
    expect(parseColorList('1,2,3,4,5,6,7,8,9,10')).toHaveLength(8);
    expect(parseRgb('#abc')).toEqual([170, 187, 204]);
    expect(parseRgb('#112233')).toEqual([17, 34, 51]);
    expect(parseRgb('#112233ff')).toEqual([17, 34, 51]);
    expect(parseRgb('rgb(1, 2, 3)')).toEqual([1, 2, 3]);
    expect(parseRgb('rgba(300 0 0 / .5)')).toEqual([255, 0, 0]);
    expect(parseRgb('red')).toBeNull();
  });

  it('gradientAt runs along the angle, out from the centre or round it, and stays in range when it drifts', () => {
    expect(gradientAt('linear', 0, 50, 100, 100, 90)).toBeCloseTo(0);
    expect(gradientAt('linear', 100, 50, 100, 100, 90)).toBeCloseTo(1);
    expect(gradientAt('linear', 50, 0, 100, 100, 180)).toBeCloseTo(0);
    expect(gradientAt('linear', 50, 100, 100, 100, 180)).toBeCloseTo(1);
    expect(gradientAt('linear', 50, 50, 100, 100, 135)).toBeCloseTo(0.5);
    expect(gradientAt('radial', 50, 50, 100, 100)).toBe(0);
    expect(gradientAt('radial', 100, 100, 100, 100)).toBeCloseTo(1);
    // conic goes out and back round the circle, so it has no seam
    expect(gradientAt('conic', 50, 0, 100, 100, 0)).toBeCloseTo(0);
    expect(gradientAt('conic', 50, 100, 100, 100, 0)).toBeCloseTo(1);
    expect(gradientAt('conic', 49.9, 0, 100, 100, 0)).toBeCloseTo(0, 1);
    for (const phase of [0.3, 1.7, 5, 42]) {
      const t = gradientAt('linear', 30, 70, 100, 100, 160, phase);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(1);
    }
    expect(gradientAt('linear', 30, 70, 100, 100, 160, 0.3)).not.toBe(gradientAt('linear', 30, 70, 100, 100, 160, 0.6));
  });
});

describe('17.21 glow, island and dots helpers', () => {
  it('parseGlowState, envelope and glowLook', () => {
    expect(parseGlowState(' LISTENING ')).toBe('listening');
    expect(parseGlowState('dancing')).toBe('idle');
    expect(parseGlowState(null)).toBe('idle');
    // a meter: quick up, slow down
    const up = envelope(0, 1, 16);
    const down = 1 - envelope(1, 0, 16);
    expect(up).toBeGreaterThan(down);
    expect(envelope(0.5, 0.5, 16)).toBe(0.5);
    expect(envelope(0, 1, 100000)).toBe(1);
    expect(envelope(0, 9, 100000)).toBe(1);
    expect(glowLook('idle').opacity).toBe(0);
    expect(glowLook('listening', 1).spread).toBeGreaterThan(glowLook('listening', 0).spread);
    expect(glowLook('thinking').turn).toBeLessThan(glowLook('listening').turn);
    expect(glowLook('speaking', 2)).toEqual(glowLook('speaking', 1));
  });

  it('readProgress, sectionInView and percentText follow the reader', () => {
    expect(readProgress(0, 1000, 400)).toBe(0);
    expect(readProgress(300, 1000, 400)).toBe(0.5);
    expect(readProgress(900, 1000, 400)).toBe(1);
    expect(readProgress(0, 300, 400)).toBe(1);
    expect(readProgress(-50, 1000, 400)).toBe(0);
    expect(sectionInView([-500, 50, 400], 0)).toBe(1);
    expect(sectionInView([200, 600], 0)).toBe(0);
    expect(sectionInView([-500, 50, 400], 0, 80, 1)).toBe(2);
    expect(sectionInView([], 0)).toBe(-1);
    expect(sectionInView([0, 100, 200], 50, 60)).toBe(1);
    expect(percentText(0.426)).toBe('43%');
    expect(percentText(2)).toBe('100%');
    expect(percentText(NaN)).toBe('0%');
  });

  it('slideFocus, dotGrow, nearestIndex and fillLabel', () => {
    expect(slideFocus(100, 100, 200)).toBe(1);
    expect(slideFocus(200, 100, 200)).toBe(0.5);
    expect(slideFocus(400, 100, 200)).toBe(0);
    expect(dotGrow(1, 3)).toBe(3);
    expect(dotGrow(0, 3)).toBe(1);
    expect(dotGrow(0.5, 3)).toBe(2);
    expect(dotGrow(1, 99)).toBe(8);
    expect(nearestIndex([0, 100, 200], 130)).toBe(1);
    expect(nearestIndex([], 5)).toBe(-1);
    expect(fillLabel('Slide {n} of {total}', 2, 5)).toBe('Slide 2 of 5');
    expect(fillLabel('第 {n} 张，共 {total} 张', 1, 3)).toBe('第 1 张，共 3 张');
    expect(fillLabel('', 1, 2)).toBe('Slide 1 of 2');
  });
});

describe('17.21 inspired parts', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.21');
  });

  it('registers six widgets under 17.21 with mo-* and usa-* names', () => {
    // 17.21 is these six and the force field (test/force-parts-17-21.test.ts)
    expect(Object.keys(WIDGETS['17.21']).sort()).toEqual([...TAGS, 'scatter-field'].map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    for (const c of cat as any[]) expect(c.since).toBe('17.21');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const name of TAGS) expect(store.has(name), name).toBe(true);
    const page = read('showcase/inspired.html');
    for (const name of TAGS) expect(page).toContain(`<mo-${name}`);
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(read('showcase/index.html')).toContain('./inspired.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'inspired');
    expect(tab.id).toBe('inspired');
    expect(tab.page).toBe('./inspired.html');
    expect(tab.title.zh).toBe('𝕏 灵感复刻');
    expect(tab.items.length).toBe(6);
    const doc = read('docs/inspired-parts-17-21.md');
    for (const name of TAGS) expect(doc).toContain(`mo-${name}`);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/inspired.html');
    expect(read('CHANGELOG.md')).toContain('17.21 inspired parts');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-ascii-print');
  });

  it('credits the X post behind every part on its card, on the demo page and in the docs', () => {
    const page = read('showcase/inspired.html');
    const doc = read('docs/inspired-parts-17-21.md');
    let posts = 0;
    for (const c of cat as any[]) {
      expect(c.inspiration?.length, c.id).toBeGreaterThan(0);
      for (const p of c.inspiration) {
        posts++;
        expect(p.url, c.id).toMatch(/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/);
        expect(p.url.split('/')[3]).toBe(p.handle);
        expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(p.author && p.note.en && p.note.zh, c.id).toBeTruthy();
        // the demo page names the post next to the demo and in the sources table, and so do the docs
        expect(page.split(p.url).length - 1, p.url).toBeGreaterThanOrEqual(2);
        expect(page).toContain(`datetime="${p.date}"`);
        expect(doc, p.url).toContain(p.url);
      }
    }
    expect(posts).toBe(8);
    expect(page.match(/<aside class="credit"/g)?.length).toBeGreaterThanOrEqual(6);
    expect(page.match(/<tr><td><code>/g)?.length).toBe(posts);
    // credits open the post in a new tab without giving it the opener
    for (const a of page.match(/<a href="https:\/\/x\.com[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    expect(read('showcase/home-collections.js')).toContain("t('inspired')");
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

  it('ascii-print is a labelled image of real characters that prints and reports when it is done', () => {
    const el = mount<any>('<mo-ascii-print cols="20" rows="10" label="Orb"></mo-ascii-print>');
    const done = events(el, 'complete');
    const root = el.querySelector('.usa-ascii') as HTMLElement;
    const pre = el.querySelector('pre') as HTMLElement;
    expect(root.getAttribute('role')).toBe('img');
    expect(root.getAttribute('aria-label')).toBe('Orb');
    expect(pre.getAttribute('aria-hidden')).toBe('true');
    expect(root.style.getPropertyValue('--usa-ascii-cols')).toBe('20');
    // reduced motion: printed from the start, and coming into view only reports it
    const lines = pre.textContent!.split('\n');
    expect(lines).toHaveLength(10);
    for (const l of lines) expect(l).toHaveLength(20);
    expect(pre.textContent!.trim().length).toBeGreaterThan(0);
    fireAll([el], true);
    expect(done).toEqual([{ cols: 20, rows: 10 }]);
    expect(el.text()).toBe(pre.textContent);
    for (const ch of el.text().replace(/\n/g, '')) expect(ASCII_RAMP).toContain(ch);
    el.print();
    expect(done).toHaveLength(2);
    // manual prints wait for print(); invert and a custom ramp; a bad scene falls back to the orb
    const m = mount<any>('<mo-ascii-print cols="16" rows="6" trigger="manual" invert ramp=" .o" scene="nope"></mo-ascii-print>');
    const mdone = events(m, 'complete');
    fireAll([m], true);
    expect(mdone).toEqual([]);
    expect(m.querySelector('.usa-ascii')!.hasAttribute('data-invert')).toBe(true);
    for (const ch of m.text().replace(/\n/g, '')) expect(' .o').toContain(ch);
    m.print();
    expect(mdone).toEqual([{ cols: 16, rows: 6 }]);
    expect(m.querySelector('.usa-ascii')!.getAttribute('aria-label')).toBe('ASCII art');
    // cols is clamped and a square scene takes 0.6 × cols rows
    const s = mount<any>('<mo-ascii-print cols="4"></mo-ascii-print>');
    expect(s.text().split('\n')[0]).toHaveLength(16);
    expect(s.text().split('\n')).toHaveLength(asciiRows(16, 1));
  });

  it('dither-gradient falls back to a CSS gradient without canvas and is decorative unless labelled', () => {
    const el = mount<any>('<mo-dither-gradient colors="#000, #f00, #fff" angle="90"><b>Hi</b></mo-dither-gradient>');
    const canvas = el.querySelector('canvas') as HTMLCanvasElement;
    expect(canvas).toBeTruthy();
    expect(el.firstElementChild).toBe(canvas);
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('data-fallback')).toBe(true);
    expect(el.style.backgroundImage).toContain('linear-gradient(90deg');
    expect(el.querySelector('b')!.textContent).toBe('Hi');
    expect(() => el.redraw()).not.toThrow();
    el.setAttribute('shape', 'radial');
    expect(el.style.backgroundImage).toContain('radial-gradient');
    el.setAttribute('shape', 'conic');
    expect(el.style.backgroundImage).toContain('conic-gradient(from 90deg');
    el.setAttribute('label', 'Sunset');
    const labelled = el.querySelector('canvas')!;
    expect(labelled.getAttribute('role')).toBe('img');
    expect(labelled.getAttribute('aria-label')).toBe('Sunset');
    expect(el.querySelectorAll('canvas')).toHaveLength(1);
    el.remove();
    expect(el.style.backgroundImage).toBe('');
    expect(el.hasAttribute('data-fallback')).toBe(false);
    expect(el.querySelector('canvas')).toBeNull();
  });

  it('flashlight-tabs is a tab list with roving focus over panels that stay in place', () => {
    const el = mount<any>('<mo-flashlight-tabs label="Sections"><div data-tab="One" id="p1"><p>1</p></div><div data-tab="Two"><p>2</p></div><div data-tab="Three"><p>3</p></div></mo-flashlight-tabs>');
    const changes = events(el, 'change');
    const list = el.querySelector('[role="tablist"]') as HTMLElement;
    expect(list.getAttribute('aria-label')).toBe('Sections');
    const tabs = [...el.querySelectorAll('[role="tab"]')] as HTMLElement[];
    const panels = [...el.querySelectorAll(':scope > [data-tab]')] as HTMLElement[];
    expect(tabs.map((t) => t.textContent)).toEqual(['One', 'Two', 'Three']);
    expect(el.count).toBe(3);
    expect(panels.map((p) => p.getAttribute('role'))).toEqual(['tabpanel', 'tabpanel', 'tabpanel']);
    expect(panels[0].id).toBe('p1');
    expect(tabs[0].getAttribute('aria-controls')).toBe('p1');
    expect(panels[1].getAttribute('aria-labelledby')).toBe(tabs[1].id);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true]);
    key(tabs[0], 'ArrowRight');
    expect(el.index).toBe(1);
    expect(document.activeElement).toBe(tabs[1]);
    expect(panels.map((p) => p.hidden)).toEqual([true, false, true]);
    key(tabs[1], 'End');
    key(tabs[2], 'ArrowRight');
    expect(el.index).toBe(0);
    key(tabs[0], 'ArrowLeft');
    expect(el.index).toBe(2);
    key(tabs[2], 'Home');
    tabs[1].click();
    el.index = 2;
    expect(changes).toEqual([
      { index: 1, label: 'Two' }, { index: 2, label: 'Three' }, { index: 0, label: 'One' }, { index: 2, label: 'Three' },
      { index: 0, label: 'One' }, { index: 1, label: 'Two' }, { index: 2, label: 'Three' },
    ]);
    el.index = 2;
    expect(changes).toHaveLength(7);
    // the light and the pill read their place from CSS variables
    expect(list.style.getPropertyValue('--fo')).not.toBe('');
    // teardown hands the panels back untouched, except the id it did not give them
    el.remove();
    expect(panels.map((p) => p.getAttribute('role'))).toEqual([null, null, null]);
    expect(panels.map((p) => p.hidden)).toEqual([false, false, false]);
    expect(panels[0].id).toBe('p1');
    expect(panels[1].id).toBe('');
    expect(panels[1].hasAttribute('tabindex')).toBe(false);
    // without panels, the tabs come from the attribute
    const bare = mount<any>('<mo-flashlight-tabs tabs="Home, Docs, , Blog" index="2"></mo-flashlight-tabs>');
    expect([...bare.querySelectorAll('[role="tab"]')].map((t) => t.textContent)).toEqual(['Home', 'Docs', 'Blog']);
    expect(bare.index).toBe(2);
    expect(bare.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Tabs');
  });

  it('edge-glow changes state and level in place, announces with a label and stays out of the way', () => {
    const el = mount<any>('<mo-edge-glow state="listening" level="0.4" label="Assistant" colors="#f00, #0f0"><p>Ask</p></mo-edge-glow>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-glow') as HTMLElement;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.dataset.state).toBe('listening');
    expect(root.hasAttribute('data-still')).toBe(true);
    expect(root.style.getPropertyValue('--g-colors')).toBe('#f00, #0f0, #f00');
    expect(root.style.getPropertyValue('--g-level')).toBe('0.4');
    expect(Number(root.style.getPropertyValue('--g-op'))).toBeGreaterThan(0);
    expect(root.querySelectorAll('span')).toHaveLength(3);
    const status = el.querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent).toBe('Assistant: listening');
    expect(el.querySelector('p')!.textContent).toBe('Ask');
    el.state = 'thinking';
    expect(el.state).toBe('thinking');
    expect(root.dataset.state).toBe('thinking');
    expect(status.textContent).toBe('Assistant: thinking');
    // the attribute updates the same glow instead of building a new one
    el.setAttribute('state', 'speaking');
    expect(el.querySelector('.usa-glow')).toBe(root);
    el.level = 0.9;
    expect(el.level).toBe(0.9);
    expect(root.style.getPropertyValue('--g-level')).toBe('0.9');
    el.setAttribute('level', '2');
    expect(el.level).toBe(1);
    el.state = 'idle';
    expect(root.style.getPropertyValue('--g-op')).toBe('0');
    expect(status.textContent).toBe('');
    el.state = 'nonsense' as any;
    expect(changes).toEqual([{ state: 'thinking' }, { state: 'speaking' }, { state: 'idle' }]);
    el.setAttribute('fixed', '');
    expect(el.querySelector('.usa-glow')!.hasAttribute('data-fixed')).toBe(true);
    expect(el.querySelectorAll('.usa-glow')).toHaveLength(1);
    // no label, no live region; the default palette has four colours
    const plain = mount<any>('<mo-edge-glow></mo-edge-glow>');
    expect(plain.querySelector('[role="status"]')).toBeNull();
    expect(plain.state).toBe('idle');
    expect(plain.querySelector('.usa-glow')!.style.getPropertyValue('--g-colors').split(',')).toHaveLength(5);
  });

  it('contents-island lists the sections, follows the reader and opens into the contents', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    const post = mount<HTMLElement>('<div id="post"><mo-contents-island for="#post" label="On this page"></mo-contents-island><h2>Intro</h2><p>a</p><h2>Setup</h2><p>b</p><h2>Deploy</h2><p>c</p></div>');
    const el = post.querySelector('mo-contents-island') as any;
    const toggles = events(el, 'toggle');
    const sections = events(el, 'section');
    const pill = el.querySelector('.usa-cisl-pill') as HTMLButtonElement;
    const nav = el.querySelector('nav') as HTMLElement;
    expect(pill.getAttribute('aria-expanded')).toBe('false');
    expect(pill.getAttribute('aria-controls')).toBe(nav.id);
    expect(nav.getAttribute('aria-label')).toBe('On this page');
    expect(nav.hidden).toBe(true);
    const links = [...el.querySelectorAll('.usa-cisl-link')] as HTMLButtonElement[];
    expect(links.map((l) => l.lastChild!.textContent)).toEqual(['Intro', 'Setup', 'Deploy']);
    expect(links[0].querySelector('span')!.textContent).toBe('01');
    // no layout in this DOM: everything fits, so it is all read
    expect(el.progress).toBe(1);
    expect(el.section).toBe(2);
    expect(el.querySelector('.usa-cisl-pct')!.textContent).toBe('100%');
    expect(el.querySelector('.usa-cisl-title')!.textContent).toBe('Deploy');
    expect(links[2].getAttribute('aria-current')).toBe('location');

    // lay the content out: 2000px tall, 400px scrolled past, the second heading just under the top
    const heads = [...post.querySelectorAll('h2')] as HTMLElement[];
    post.getBoundingClientRect = rect(-400, 2000);
    heads[0].getBoundingClientRect = rect(-380);
    heads[1].getBoundingClientRect = rect(40);
    heads[2].getBoundingClientRect = rect(900);
    document.dispatchEvent(new Event('scroll'));
    await frames();
    expect(el.section).toBe(1);
    expect(el.progress).toBeCloseTo(400 / (2000 - window.innerHeight), 2);
    expect(el.querySelector('.usa-cisl-title')!.textContent).toBe('Setup');
    expect(links[1].getAttribute('aria-current')).toBe('location');
    expect(links[2].hasAttribute('aria-current')).toBe(false);
    expect(sections).toEqual([{ index: 1, title: 'Setup' }]);

    pill.click();
    expect(el.expanded).toBe(true);
    expect(pill.getAttribute('aria-expanded')).toBe('true');
    expect(nav.hidden).toBe(false);
    key(links[0], 'Escape');
    expect(el.expanded).toBe(false);
    expect(document.activeElement).toBe(pill);
    el.toggle();
    // picking a section scrolls to it, focuses its heading and closes
    links[2].click();
    expect(window.scrollTo).toHaveBeenCalled();
    expect(document.activeElement).toBe(heads[2]);
    expect(heads[2].getAttribute('tabindex')).toBe('-1');
    expect(el.expanded).toBe(false);
    el.expanded = true;
    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    expect(el.expanded).toBe(false);
    expect(toggles).toEqual([{ expanded: true }, { expanded: false }, { expanded: true }, { expanded: false }, { expanded: true }, { expanded: false }]);

    // new content: refresh() reads the headings again
    post.insertAdjacentHTML('beforeend', '<h2>FAQ</h2>');
    el.refresh();
    expect(el.querySelectorAll('.usa-cisl-link')).toHaveLength(4);
    // a remount keeps it open
    el.expanded = true;
    el.setAttribute('selector', 'h3');
    expect(el.expanded).toBe(true);
    expect(el.querySelectorAll('.usa-cisl-link')).toHaveLength(0);
    expect(el.querySelector('.usa-cisl-title')!.textContent).toBe('On this page');
    // an invalid selector lists nothing instead of throwing, and leaves exactly one island
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(() => el.setAttribute('selector', 'x-invalid-%')).not.toThrow();
    expect(warn).toHaveBeenCalled();
    expect(el.querySelectorAll('.usa-cisl')).toHaveLength(1);
    expect(el.querySelectorAll('.usa-cisl-link')).toHaveLength(0);
  });

  it('stretch-dots draws one dot per slide, keeps the slides and moves to the one asked for', () => {
    const el = mount<any>('<mo-stretch-dots label="Gallery" dot-label="Photo {n} / {total}"><div>A</div><div>B</div><div>C</div></mo-stretch-dots>');
    const changes = events(el, 'change');
    const track = el.querySelector('.usa-sdots-track') as HTMLElement;
    expect(track.getAttribute('role')).toBe('region');
    expect(track.getAttribute('aria-roledescription')).toBe('carousel');
    expect(track.getAttribute('aria-label')).toBe('Gallery');
    expect(track.tabIndex).toBe(0);
    expect([...track.children].map((c) => c.textContent)).toEqual(['A', 'B', 'C']);
    const dots = [...el.querySelectorAll('.usa-sdots-dot')] as HTMLButtonElement[];
    expect(el.count).toBe(3);
    expect(dots.map((d) => d.getAttribute('aria-label'))).toEqual(['Photo 1 / 3', 'Photo 2 / 3', 'Photo 3 / 3']);
    expect(dots[0].getAttribute('aria-current')).toBe('true');
    expect(dots[0].style.getPropertyValue('--grow')).toBe('3');
    expect(dots[1].style.getPropertyValue('--grow')).toBe('1');
    dots[2].click();
    expect(el.index).toBe(2);
    expect(dots[2].getAttribute('aria-current')).toBe('true');
    expect(dots[0].hasAttribute('aria-current')).toBe(false);
    expect(dots[2].style.getPropertyValue('--grow')).toBe('3');
    el.go(0);
    el.go(0);
    expect(changes).toEqual([{ index: 2 }, { index: 0 }]);
    // the slides are the same nodes, handed back on teardown
    const a = track.firstElementChild;
    el.remove();
    expect(el.firstElementChild).toBe(a);
    expect([...el.children].map((c) => c.textContent)).toEqual(['A', 'B', 'C']);
    // for: dots for a scroller the page already has
    const rail = mount<HTMLElement>('<div id="rail"><i>1</i><i>2</i><i>3</i><i>4</i></div>');
    const ext = mount<any>('<mo-stretch-dots for="#rail" stretch="2"></mo-stretch-dots>');
    expect(ext.querySelector('.usa-sdots-track')).toBeNull();
    expect(ext.querySelectorAll('.usa-sdots-dot')).toHaveLength(4);
    expect(rail.children).toHaveLength(4);
    expect((ext.querySelector('.usa-sdots-dot') as HTMLElement).style.getPropertyValue('--grow')).toBe('2');
    expect(ext.querySelector('.usa-sdots-dots')!.getAttribute('aria-label')).toBe('Slides');
  });
});
