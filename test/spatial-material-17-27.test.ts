import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  pinchDelta, zoomAbout, viewOverflow, coast, isTap, clusterAtRest, clusterSeed, outlinePoints, smoothPath, MATERIALS,
  materialOf, hexRgb, mixMaterial, fresnel, thinFilm, filmStops, ORB_STATES, orbMotion, levelFollow, lensSample,
  dropStretch, inlineParts, streamWords, settledText, moveItem, dropIndex, queueSummary, parseGraph, edgeKey, makesCycle,
  wire, snapGrid, clipTime, trimRange, clipPeaks, clipWindow, toolbarSpot, ARM_REST, ARM_START, ARM_END, armAngle,
  armProgress, platterSpeed, platterStep, scratchRate, safeMediaUrl, fillText,
} from '../src/components/widgets/spatial-kit-27';
import { components as cat } from '../showcase/catalog/spatial-material.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = [
  'magnetic-cluster', 'pinch-stage', 'softbody-panel', 'liquid-lens', 'iridescent-surface', 'product-stage', 'fluid-orb',
  'ai-stream', 'generation-queue', 'node-canvas', 'clip-trimmer', 'contextual-toolbar', 'turntable',
];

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
const read = (f: string) => readFileSync(f, 'utf8');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.27 spatial & material helpers', () => {
  it('gestures: pinch deltas, zooming about a point, bounds, coasting and taps', () => {
    expect(pinchDelta({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }, { x: 200, y: 0 })).toEqual({ scale: 2, rotate: 0, dx: 50, dy: 0, cx: 50, cy: 0 });
    expect(pinchDelta({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 100 })).toEqual({ scale: 1, rotate: 90, dx: -50, dy: 50, cx: 50, cy: 0 });
    // fingers that start on one spot never divide by zero
    expect(pinchDelta({ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 0, y: 0 }, { x: 10, y: 0 }).scale).toBe(1);
    const v = { x: 0, y: 0, scale: 1, rotate: 0 };
    // the point under (100, 50) stays put
    expect(zoomAbout(v, 2, 100, 50)).toEqual({ x: -100, y: -50, scale: 2, rotate: 0 });
    expect([zoomAbout(v, 100, 0, 0).scale, zoomAbout(v, 0.1, 0, 0).scale, zoomAbout(v, NaN, 0, 0).scale, zoomAbout(v, 1, 0, 0, 0.5, 6, 30).rotate]).toEqual([6, 0.5, 1, 30]);
    expect(viewOverflow({ x: 10, y: 0, scale: 1, rotate: 0 }, 100, 100, 200, 200)).toEqual({ dx: -10, dy: 0 });
    expect(viewOverflow({ x: -5, y: 90, scale: 1, rotate: 0 }, 100, 100, 50, 50)).toEqual({ dx: 5, dy: -40 });
    expect([coast(100, 0), coast(100, 0.325), coast(NaN, 1)]).toEqual([100, 36.7879, 0]);
    expect([isTap(3, 4, 100), isTap(6, 0, 100), isTap(0, 0, 600), isTap(NaN, 0, 0)]).toEqual([true, false, false, false]);
  });

  it('cluster and soft body: rest, seeds, outlines and paths', () => {
    expect(clusterAtRest([{ x: 0, y: 0, vx: 1, vy: 1, r: 10, on: false }])).toBe(true);
    expect(clusterAtRest([{ x: 0, y: 0, vx: 10, vy: 0, r: 10, on: false }])).toBe(false);
    expect(clusterAtRest([{ x: 0, y: 0, vx: 900, vy: 0, r: 10, on: false, held: true }])).toBe(true);
    const seed = clusterSeed(5, 300, 200);
    expect(seed.length).toBe(5);
    // a sunflower spiral inside 0.42 of the short side
    for (const p of seed) expect(Math.hypot(p.x - 150, p.y - 100)).toBeLessThanOrEqual(84.01);
    expect(clusterSeed(-3, 100, 100)).toEqual([]);
    expect([outlinePoints(100, 50, 10, 3).length, outlinePoints(100, 50, 10, 500).length, outlinePoints(100, 50, 10, 40).length]).toEqual([8, 160, 40]);
    expect(outlinePoints(100, 50, 0, 8)[0]).toEqual({ x: 0, y: 0 });
    for (const p of outlinePoints(120, 80, 20, 64)) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(120);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(80);
    }
    expect(smoothPath([{ x: 0, y: 0 }, { x: 1, y: 1 }])).toBe('');
    const d = smoothPath(outlinePoints(100, 60, 12, 16));
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.match(/C/g)?.length).toBe(16);
  });

  it('materials: the list, lookup, colours, blending, Fresnel and thin films', () => {
    expect(MATERIALS.map((m) => m.id)).toEqual(['brushed', 'anodized', 'ceramic', 'silicone', 'pearl', 'glass']);
    expect([materialOf('Pearl').id, materialOf(' glass ').id, materialOf('gold').id, materialOf(null).id]).toEqual(['pearl', 'glass', 'brushed', 'brushed']);
    expect([hexRgb('#fff'), hexRgb('#102030'), hexRgb('red'), hexRgb('#12345')]).toEqual([[255, 255, 255], [16, 32, 48], [200, 200, 200], [200, 200, 200]]);
    const a = materialOf('brushed');
    const b = materialOf('glass');
    expect(mixMaterial(a, b, 0.25).id).toBe('brushed');
    expect(mixMaterial(a, b, 0.75).id).toBe('glass');
    expect(mixMaterial(a, b, 0)).toEqual(a);
    expect(mixMaterial(a, b, 1)).toEqual(b);
    expect(mixMaterial(a, b, 0.5).transmission).toBe(0.46);
    expect([fresnel(1), fresnel(0), fresnel(0.5), fresnel(NaN)]).toEqual([0.04, 1, 0.07, 0.04]);
    const film = thinFilm(420);
    expect(film.length).toBe(3);
    for (const c of film) {
      expect(Number.isInteger(c)).toBe(true);
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThanOrEqual(255);
    }
    // a film thinner than a wavelength reflects almost nothing (the half-wave shift cancels it)
    expect(thinFilm(0)).toEqual([0, 0, 0]);
    // the colour moves with the angle
    expect(thinFilm(420, 1)).not.toEqual(thinFilm(420, 0.4));
    const stops = filmStops(420, 0, 0, 0.7, '#f2f2f6', 7);
    expect(stops.length).toBe(7);
    expect(stops[0]).toMatch(/^rgb\(\d+ \d+ \d+\) 0%$/);
    expect(stops[6]).toMatch(/ 100%$/);
    // no strength: only the base colour
    expect(new Set(filmStops(420, 0.3, -0.2, 0, '#102030', 4).map((s) => s.split(')')[0]))).toEqual(new Set(['rgb(16 32 48']));
  });

  it('orb and lens: state motion, level following, lens bending and drop stretch', () => {
    expect(ORB_STATES).toEqual(['idle', 'listening', 'thinking', 'speaking', 'error']);
    expect(orbMotion('idle')).toEqual({ amp: 0.04, speed: 0.35, swirl: 0.15, hue: 220 });
    expect([orbMotion('listening', 0).amp, orbMotion('listening', 1).amp, orbMotion('listening', 9).amp]).toEqual([0.06, 0.22, 0.22]);
    expect([orbMotion('error').hue, orbMotion('nonsense').hue, orbMotion('thinking').swirl]).toEqual([6, 220, 1]);
    expect([levelFollow(0, 1, 0), levelFollow(0, 1, 1), levelFollow(1, 0, 0.28)]).toEqual([0, 1, 0.3679]);
    // rises faster than it falls
    expect(levelFollow(0, 1, 0.1)).toBeGreaterThan(1 - levelFollow(1, 0, 0.1));
    expect([lensSample(0, 2), lensSample(0.5, 2), lensSample(1, 2), lensSample(1, 4)]).toEqual([0, 0.25, 1, 1]);
    for (let r = 0, prev = -1; r <= 1; r += 0.05) {
      const s = lensSample(r, 2);
      expect(s).toBeGreaterThanOrEqual(prev);
      prev = s;
    }
    expect(dropStretch(0, 0)).toEqual({ angle: 0, sx: 1, sy: 1 });
    expect(dropStretch(1000, 0)).toEqual({ angle: 0, sx: 1.35, sy: 0.7407 });
    expect(dropStretch(0, 100)).toEqual({ angle: 90, sx: 1.06, sy: 0.9434 });
  });

  it('ai stream: safe inline parts, words and settled sentences', () => {
    expect(inlineParts('a `b` **c** *d*\ne')).toEqual([
      { kind: 'text', text: 'a ' }, { kind: 'code', text: 'b' }, { kind: 'text', text: ' ' }, { kind: 'strong', text: 'c' },
      { kind: 'text', text: ' ' }, { kind: 'em', text: 'd' }, { kind: 'break', text: '' }, { kind: 'text', text: 'e' },
    ]);
    // unclosed markers stay text; markup is only ever text
    expect(inlineParts('2 * 3 and **x')).toEqual([{ kind: 'text', text: '2 * 3 and **x' }]);
    expect(inlineParts('<img src=x onerror=alert(1)>')).toEqual([{ kind: 'text', text: '<img src=x onerror=alert(1)>' }]);
    expect(inlineParts('')).toEqual([]);
    expect(streamWords('Hello  big world')).toEqual(['Hello  ', 'big ', 'world']);
    expect(streamWords('你好 ok')).toEqual(['你', '好', ' ', 'ok']);
    expect(streamWords('')).toEqual([]);
    expect([settledText('One. Two'), settledText('No end'), settledText('好的。还有'), settledText('Done!')]).toEqual(['One.', '', '好的。', 'Done!']);
  });

  it('queue and graph: moving, dropping, summaries, parsing and loops', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, -5)).toEqual(['c', 'a', 'b']);
    expect(moveItem([], 0, 1)).toEqual([]);
    expect([dropIndex(0, 70, 30, 5), dropIndex(1, -500, 30, 5), dropIndex(0, 1000, 30, 5)]).toEqual([2, 0, 4]);
    expect(queueSummary([{ state: 'done' }, { state: 'running', progress: 0.5 }, { state: 'queued' }, { state: 'cancelled' }, { state: 'weird' }])).toEqual({
      queued: 2, running: 1, done: 1, failed: 0, cancelled: 1, total: 5, progress: 0.375,
    });
    expect(queueSummary([])).toEqual({ queued: 0, running: 0, done: 0, failed: 0, cancelled: 0, total: 0, progress: 0 });
    const g = parseGraph(JSON.stringify({
      nodes: [
        { id: 'a', title: 'A', outputs: ['out'] },
        { id: 'b<script>', title: '<b>B</b>', inputs: ['in'], outputs: ['out'], x: 'nope', y: 1e9 },
        { id: 'a', title: 'duplicate' },
      ],
      edges: [
        { from: 'a', out: 'out', to: 'bscript', in: 'in' },
        { from: 'a', out: 'out', to: 'bscript', in: 'in' },
        { from: 'a', out: 'nope', to: 'bscript', in: 'in' },
        { from: 'bscript', out: 'out', to: 'bscript', in: 'in' },
      ],
    }));
    expect(g.nodes.map((n) => n.id)).toEqual(['a', 'bscript']);
    expect(g.nodes[1]).toMatchObject({ x: 0, y: 1e5, inputs: ['in'], outputs: ['out'] });
    expect(g.edges).toEqual([{ from: 'a', out: 'out', to: 'bscript', in: 'in' }]);
    expect(parseGraph('not json')).toEqual({ nodes: [], edges: [] });
    expect(edgeKey({ from: 'a', out: 'o', to: 'b', in: 'i' })).toBe('a.o>b.i');
    const chain = [{ from: 'a', out: 'o', to: 'b', in: 'i' }, { from: 'b', out: 'o', to: 'c', in: 'i' }];
    expect([makesCycle(chain, 'c', 'a'), makesCycle(chain, 'a', 'c'), makesCycle(chain, 'x', 'x')]).toEqual([true, false, true]);
    expect(wire(0, 0, 100, 0)).toBe('M0 0C50 0 50 0 100 0');
    expect([snapGrid(13, 8), snapGrid(-3, 8), snapGrid(3.456, 0)]).toEqual([16, 0, 3.46]);
  });

  it('clips, toolbar and turntable: times, ranges, peaks, windows, placement and the platter', () => {
    expect([clipTime(75.3), clipTime(3725), clipTime(-4), clipTime(59.99, false)]).toEqual(['1:15.3', '1:02:05.0', '0:00.0', '0:59']);
    expect(trimRange(2, 1, 10)).toEqual({ start: 2, end: 2.5 });
    expect(trimRange(5.8, 6, 10, 0.5, 'start')).toEqual({ start: 5.5, end: 6 });
    expect(trimRange(5, 5.2, 10, 0.5, 'end')).toEqual({ start: 5, end: 5.5 });
    expect(trimRange(-3, 99, 10)).toEqual({ start: 0, end: 10 });
    expect(clipPeaks('0.2,0.8', 4)).toEqual([0.2, 0.2, 0.8, 0.8]);
    expect(clipPeaks(null, 10, 3)).toEqual(clipPeaks(null, 10, 3));
    expect(clipPeaks(null, 2).length).toBe(4);
    expect(clipWindow(60, 2, 0.5)).toEqual({ from: 15, to: 45 });
    expect(clipWindow(60, 0.5, 2)).toEqual({ from: 0, to: 60 });
    expect(toolbarSpot({ x: 100, y: 100, w: 40, h: 20 }, 120, 40, 400, 400)).toEqual({ x: 60, y: 52, below: false, arrow: 60 });
    expect(toolbarSpot({ x: 100, y: 10, w: 40, h: 20 }, 120, 40, 400, 400)).toEqual({ x: 60, y: 38, below: true, arrow: 60 });
    expect(toolbarSpot({ x: 0, y: 100, w: 10, h: 20 }, 120, 40, 400, 400)).toMatchObject({ x: 8, arrow: 12 });
    expect([ARM_REST, ARM_START, ARM_END]).toEqual([0, 18, 38]);
    expect([armAngle(0), armAngle(0.5), armAngle(1), armAngle(2)]).toEqual([18, 28, 38, 38]);
    expect([armProgress(10), armProgress(16), armProgress(28), armProgress(60)]).toEqual([-1, 0, 0.5, 1]);
    expect([platterSpeed(33.333), platterSpeed(45), platterSpeed(-3)]).toEqual([199.998, 270, 0]);
    const up = platterStep(0, 200, 0.1);
    expect(up).toBeGreaterThan(0);
    expect(up).toBeLessThan(200);
    // spins up faster than it coasts down
    expect(up).toBeGreaterThan(200 - platterStep(200, 0, 0.1));
    expect(platterStep(199.97, 200, 0)).toBe(200);
    expect([scratchRate(270, 45), scratchRate(10000, 33.333), scratchRate(-10000, 33.333), scratchRate(0, 45)]).toEqual([1, 4, -4, 0]);
  });

  it('safe media URLs and localizable phrases', () => {
    for (const ok of ['https://cdn.example/a.mp3', 'http://x/a.png', 'blob:https://x/1', 'song.mp3', '/media/cover.webp', 'data:image/png;base64,AA', 'data:audio/mpeg;base64,AA'])
      expect(safeMediaUrl(ok), ok).toBe(ok);
    for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', ' javascript:x', 'java\tscript:x', '//evil.example/a.mp3', 'data:text/html,<b>x</b>', 'data:image/svg', 'vbscript:x', '', null])
      expect(safeMediaUrl(bad as string), String(bad)).toBe('');
    expect(fillText('Moved {title} to {n}', { title: 'A', n: 2 })).toBe('Moved A to 2');
    expect(fillText('{x} and {toString}', {})).toBe('{x} and {toString}');
    expect(fillText('移到第 {n} 位', { n: 3 })).toBe('移到第 3 位');
  });
});

describe('17.27 spatial & material widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.27');
  });

  it('registers thirteen widgets under 17.27 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.27']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/spatial-material.html');
    const doc = read('docs/spatial-material-17-27.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.27');
      expect(c.entry).toBe('widgets');
      // original work: no outside credit; only the WebGL pair declares the runtime its renderer comes from
      expect(c.inspiration).toBeUndefined();
      expect(c.requires).toEqual(['product-stage', 'fluid-orb'].includes(c.id) ? ['spatial-instruments'] : undefined);
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(page.match(/<output class="log"/g)?.length).toBe(13);
    expect(read('showcase/index.html')).toContain('./spatial-material.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'spatial-material');
    expect((COLLECTIONS as any[])[8]).toBe(tab);
    expect(tab.page).toBe('./spatial-material.html');
    expect(tab.since).toBe('17.27');
    expect(tab.items.length).toBe(8);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/spatial-material.html');
    expect(read('CHANGELOG.md')).toContain('17.27 spatial & material');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-product-stage');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.27')");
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

  it('magnetic-cluster picks by tap and script, keeps to max and moves focus with the keys', () => {
    const el = mount<any>('<mo-magnetic-cluster items="Red,Green,Blue,Red" value="Green,Pink" max="2" label="Colours"></mo-magnetic-cluster>');
    const changes = events(el, 'change');
    const limits = events(el, 'limit');
    const root = el.querySelector('.usa-cluster')!;
    const chips = [...el.querySelectorAll('button.usa-cluster-chip')] as HTMLButtonElement[];
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Colours');
    // duplicates dropped, unknown values ignored
    expect(chips.map((c) => c.textContent)).toEqual(['Red', 'Green', 'Blue']);
    expect(chips.map((c) => c.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
    expect(chips.map((c) => c.tabIndex)).toEqual([0, -1, -1]);
    expect(el.value).toEqual(['Green']);
    chips[0].click();
    expect(changes).toEqual([{ value: ['Green', 'Red'], item: 'Red', selected: true }]);
    expect(el.getAttribute('value')).toBe('Green,Red');
    // a third pick is over the limit
    chips[2].click();
    expect(limits).toEqual([{ item: 'Blue', max: 2 }]);
    expect(changes.length).toBe(1);
    el.select('Green', false);
    expect(changes.at(-1)).toEqual({ value: ['Red'], item: 'Green', selected: false });
    el.clear();
    expect(changes.at(-1)).toEqual({ value: [], item: undefined, selected: false });
    expect(el.hasAttribute('value')).toBe(false);
    // writing the attribute updates the chips without rebuilding them
    el.setAttribute('value', 'Blue');
    expect(el.querySelector('button.usa-cluster-chip')).toBe(chips[0]);
    expect(chips[2].getAttribute('aria-pressed')).toBe('true');
    chips[0].focus();
    key(chips[0], 'ArrowRight');
    expect(document.activeElement).toBe(chips[1]);
    expect(chips.map((c) => c.tabIndex)).toEqual([-1, 0, -1]);
    key(chips[1], 'End');
    expect(document.activeElement).toBe(chips[2]);
    key(chips[2], 'ArrowDown');
    expect(document.activeElement).toBe(chips[0]);
    // a window blur with no drag under way changes nothing
    window.dispatchEvent(new Event('blur'));
    expect(changes.length).toBe(3);
    const off = mount<any>('<mo-magnetic-cluster items="A,B" disabled></mo-magnetic-cluster>');
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    expect(off.querySelector('.usa-cluster')!.getAttribute('aria-label')).toBe('Options');
  });

  it('pinch-stage zooms, resets and pans from the keyboard and gives its children back', () => {
    const el = mount<any>('<mo-pinch-stage max="3" label="Plan"><img alt="floor plan" src="plan.png"></mo-pinch-stage>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-pinch') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Plan');
    expect(root.getAttribute('aria-roledescription')).toBe('zoomable view');
    expect(root.tabIndex).toBe(0);
    expect(el.querySelector('.usa-pinch-content img')).toBeTruthy();
    expect(el.view.scale).toBe(1);
    key(root, '+');
    expect(changes.at(-1).scale).toBe(1.25);
    expect(el.querySelector('.usa-pinch-badge')!.textContent).toBe('125%');
    expect(root.hasAttribute('data-zoomed')).toBe(true);
    el.zoomTo(9);
    expect(el.view.scale).toBe(3);
    key(root, '0');
    expect(changes.at(-1).scale).toBe(1);
    const count = changes.length;
    // already at the minimum: nothing new to report
    key(root, '-');
    expect(changes.length).toBe(count);
    // turning is off unless `rotate` is set
    el.rotateBy(30);
    key(root, ']');
    expect(el.view.rotate).toBe(0);
    el.remove();
    expect(el.querySelector('img')).toBeTruthy();
    expect(el.querySelector('.usa-pinch')).toBeNull();
    const turn = mount<any>('<mo-pinch-stage rotate><p>x</p></mo-pinch-stage>');
    key(turn.querySelector('.usa-pinch')!, ']');
    expect(turn.view.rotate).toBe(15);
    turn.reset();
    expect(turn.view).toEqual({ x: 0, y: 0, scale: 1, rotate: 0 });
  });

  it('softbody-panel draws its outline, names itself only when labelled and keeps its content', () => {
    const el = mount<any>('<mo-softbody-panel label="Jelly"><button>Inside</button></mo-softbody-panel>');
    const root = el.querySelector('.usa-soft') as HTMLElement;
    expect(root.getAttribute('role')).toBe('region');
    expect(root.getAttribute('aria-label')).toBe('Jelly');
    const svg = el.querySelector('svg.usa-soft-body')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('viewBox')).toBe('-56 -56 392 292');
    const d = el.querySelector('svg.usa-soft-body path')!.getAttribute('d')!;
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    // the content stays ordinary and clickable
    let clicked = 0;
    const btn = el.querySelector('.usa-soft-content button') as HTMLButtonElement;
    btn.addEventListener('click', () => clicked++);
    btn.click();
    expect(clicked).toBe(1);
    // under reduced motion pokes and wobbles do nothing visible and never throw
    el.poke(2);
    el.wobble();
    window.dispatchEvent(new Event('blur'));
    const plain = mount<any>('<mo-softbody-panel><p>x</p></mo-softbody-panel>');
    expect(plain.querySelector('.usa-soft')!.hasAttribute('role')).toBe(false);
  });

  it('liquid-lens is a keyboard slider that moves, reports where it rests and keeps the copy out of the tab order', () => {
    const el = mount<any>('<mo-liquid-lens size="150" label="Loupe"><p>Text <a href="#a">link</a></p></mo-liquid-lens>');
    const moves = events(el, 'move');
    const drop = el.querySelector('.usa-lql-drop') as HTMLElement;
    expect(drop.getAttribute('role')).toBe('slider');
    expect(drop.getAttribute('aria-label')).toBe('Loupe');
    expect(drop.tabIndex).toBe(0);
    // jsdom has no layout: the box falls back to twice the lens size, and the drop starts in the middle
    expect([el.x, el.y]).toEqual([150, 150]);
    expect(drop.getAttribute('aria-valuetext')).toBe('150, 150');
    key(drop, 'ArrowRight');
    expect(moves).toEqual([{ x: 160, y: 150 }]);
    key(drop, 'ArrowUp', { shiftKey: true });
    expect(moves.at(-1)).toEqual({ x: 160, y: 110 });
    expect(drop.getAttribute('aria-valuetext')).toBe('160, 110');
    el.moveTo(-50, 9999);
    expect([el.x, el.y]).toEqual([0, 300]);
    el.setAttribute('x', '40');
    expect(el.x).toBe(40);
    // the magnified copy is hidden from assistive tech and its links cannot take focus
    const copy = el.querySelector('.usa-lql-copy') as HTMLElement;
    expect(el.querySelector('.usa-lql-view')!.getAttribute('aria-hidden')).toBe('true');
    expect(copy.hasAttribute('inert')).toBe(true);
    for (const a of copy.querySelectorAll('a')) expect(a.getAttribute('tabindex')).toBe('-1');
    expect((el.querySelector('.usa-lql-content a') as HTMLElement).hasAttribute('tabindex')).toBe(false);
  });

  it('iridescent-surface tilts from the keyboard, clamps and settles back', () => {
    const el = mount<any>('<mo-iridescent-surface thickness="460" label="Pearl card"><h3>Pearl</h3></mo-iridescent-surface>');
    const tilts = events(el, 'tilt');
    const root = el.querySelector('.usa-iris') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Pearl card');
    expect(root.tabIndex).toBe(0);
    for (const c of ['.usa-iris-film', '.usa-iris-glint', '.usa-iris-rim']) expect(el.querySelector(c)!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.usa-iris-content h3')!.textContent).toBe('Pearl');
    key(root, 'ArrowRight');
    expect(tilts).toEqual([{ x: 0.25, y: 0 }]);
    expect([el.tiltX, el.tiltY]).toEqual([0.25, 0]);
    expect(root.style.getPropertyValue('--ry')).toBe('2.00deg');
    key(root, 'ArrowDown', { shiftKey: true });
    expect(tilts.at(-1)).toEqual({ x: 0.25, y: 0.5 });
    el.tiltTo(5, -5);
    expect(tilts.at(-1)).toEqual({ x: 1, y: -1 });
    key(root, 'Escape');
    expect(tilts.at(-1)).toEqual({ x: 0, y: 0 });
    el.tiltTo(NaN, 0.5);
    expect(tilts.at(-1)).toEqual({ x: 0, y: 0.5 });
    window.dispatchEvent(new Event('blur'));
    expect(tilts.at(-1)).toEqual({ x: 0, y: 0 });
  });

  it('product-stage falls back to CSS without the runtime, swaps materials as a radio group and speaks its words', () => {
    const el = mount<any>(
      '<mo-product-stage model="puck" material="ceramic" materials="brushed:拉丝铝,ceramic:陶瓷,glass:玻璃,gold:金,pearl" material-label="材质" viewer-label="3D 预览" hint-label="{material}，{deg} 度，{zoom} 倍" label="花瓶"></mo-product-stage>',
    );
    const mats = events(el, 'material');
    const zooms = events(el, 'zoom');
    const root = el.querySelector('.usa-stage') as HTMLElement;
    const view = el.querySelector('.usa-stage-view') as HTMLElement;
    // no spatial-instruments module registered: the CSS object, said on the element and its host, and no alert
    expect(root.dataset.renderer).toBe('css');
    expect(el.dataset.renderer).toBe('css');
    expect(root.dataset.model).toBe('puck');
    expect(view.getAttribute('role')).toBe('group');
    expect(view.getAttribute('aria-label')).toBe('花瓶');
    expect(view.getAttribute('aria-roledescription')).toBe('3D 预览');
    const hint = el.querySelector(`#${view.getAttribute('aria-describedby')}`)!;
    expect(hint.textContent).toMatch(/^陶瓷，\d+ 度，1\.0 倍$/);
    const group = el.querySelector('.usa-stage-swatches')!;
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('材质');
    const swatches = [...el.querySelectorAll('button.usa-stage-swatch')] as HTMLButtonElement[];
    // unknown ids dropped, the built-in order kept, names from the pairs
    expect(swatches.map((b) => b.dataset.material)).toEqual(['brushed', 'ceramic', 'pearl', 'glass']);
    expect(swatches.map((b) => b.getAttribute('aria-label'))).toEqual(['拉丝铝', '陶瓷', 'Pearlescent', '玻璃']);
    expect(swatches.map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false', 'false']);
    expect(swatches.map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(el.material).toBe('ceramic');
    expect(el.querySelector('.usa-stage-name')!.textContent).toBe('陶瓷');
    swatches[3].click();
    expect(mats).toEqual([{ material: 'glass', name: '玻璃' }]);
    expect(el.getAttribute('material')).toBe('glass');
    expect(hint.textContent).toMatch(/^玻璃，/);
    key(swatches[3], 'ArrowRight');
    expect(mats.at(-1)).toEqual({ material: 'brushed', name: '拉丝铝' });
    expect(document.activeElement).toBe(swatches[0]);
    key(swatches[0], 'End');
    expect(mats.at(-1).material).toBe('glass');
    // set from outside: no event, no rebuild
    el.material = 'pearl';
    expect(mats.length).toBe(3);
    expect(el.querySelector('button.usa-stage-swatch')).toBe(swatches[0]);
    expect(swatches[2].getAttribute('aria-checked')).toBe('true');
    key(view, '+');
    expect(zooms).toEqual([{ zoom: 1.2 }]);
    el.zoomTo(99);
    expect(zooms.at(-1)).toEqual({ zoom: 2.6 });
    key(view, '0');
    expect(zooms.at(-1)).toEqual({ zoom: 1 });
    const plain = mount<any>('<mo-product-stage material="nope" model="rocket"></mo-product-stage>');
    expect(plain.material).toBe('brushed');
    expect((plain.querySelector('.usa-stage') as HTMLElement).dataset.model).toBe('vessel');
    expect(plain.querySelectorAll('button.usa-stage-swatch').length).toBe(6);
  });

  it('fluid-orb is a real button whose state is said in words, toggles and falls back to SVG', () => {
    const el = mount<any>('<mo-fluid-orb toggle states="待命,聆听中,思考中,回答中,出错了" label="语音助手"></mo-fluid-orb>');
    const presses = events(el, 'press');
    const btn = el.querySelector('button.usa-orb-button') as HTMLButtonElement;
    const status = el.querySelector('.usa-orb-state')!;
    expect(btn.type).toBe('button');
    expect(btn.getAttribute('aria-label')).toBe('语音助手: 待命');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent).toBe('待命');
    expect((el.querySelector('.usa-orb') as HTMLElement).dataset.renderer).toBe('svg');
    expect(el.dataset.renderer).toBe('svg');
    expect(el.querySelector('.usa-orb-svg')!.getAttribute('aria-hidden')).toBe('true');
    btn.click();
    expect(presses).toEqual([{ pressed: true, state: 'idle' }]);
    expect(el.pressed).toBe(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    el.state = 'listening';
    expect(status.textContent).toBe('聆听中');
    expect(btn.getAttribute('aria-label')).toBe('语音助手: 聆听中');
    // a level many times a second never touches the attribute
    el.level = 0.7;
    expect(el.level).toBe(0.7);
    el.level = 9;
    expect(el.level).toBe(1);
    el.level = NaN;
    expect(el.level).toBe(0);
    expect(el.hasAttribute('level')).toBe(false);
    btn.click();
    expect(presses.at(-1)).toEqual({ pressed: false, state: 'listening' });
    el.setAttribute('state', 'bogus');
    expect(el.state).toBe('idle');
    expect(status.textContent).toBe('待命');
    // without `toggle` a press is a plain button press
    const plain = mount<any>('<mo-fluid-orb state="error"></mo-fluid-orb>');
    const plainPress = events(plain, 'press');
    const b = plain.querySelector('button') as HTMLButtonElement;
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.getAttribute('aria-label')).toBe('Assistant: Something went wrong');
    b.click();
    expect(plainPress).toEqual([{ pressed: true, state: 'error' }]);
  });

  it('ai-stream streams pushed text safely, formats it and stops, finishes, fails, copies and retries', async () => {
    const el = mount<any>('<mo-ai-stream label="回答" thinking-label="思考中" stop-label="停止" copy-label="复制" copied-label="已复制" retry-label="重试" stopped-label="已停止" done-label="回答完毕" error-label="出错了"></mo-ai-stream>');
    const states = events(el, 'state');
    const dones = events(el, 'done');
    const stops = events(el, 'stop');
    const retries = events(el, 'retry');
    const root = el.querySelector('.usa-ai') as HTMLElement;
    const body = el.querySelector('.usa-ai-body') as HTMLElement;
    const live = el.querySelector('.usa-sp-sr') as HTMLElement;
    const [stopBtn, copyBtn, retryBtn] = [...el.querySelectorAll('button.usa-ai-btn')] as HTMLButtonElement[];
    expect(root.getAttribute('aria-label')).toBe('回答');
    expect([stopBtn.textContent, copyBtn.textContent, retryBtn.textContent]).toEqual(['停止', '复制', '重试']);
    expect(el.state).toBe('idle');
    expect([stopBtn.hidden, copyBtn.hidden, retryBtn.hidden]).toEqual([true, true, true]);
    el.start();
    expect(states).toEqual([{ state: 'thinking' }]);
    expect(live.textContent).toBe('思考中');
    expect((el.querySelector('.usa-ai-thinking') as HTMLElement).hidden).toBe(false);
    expect(stopBtn.hidden).toBe(false);
    // reduced motion: the text is shown as it arrives
    el.push('Hello **big** `x` <img src=x onerror=alert(1)>. ');
    expect(states.at(-1)).toEqual({ state: 'streaming' });
    expect(body.getAttribute('aria-busy')).toBe('true');
    expect(body.querySelector('strong')!.textContent).toBe('big');
    expect(body.querySelector('code.usa-ai-code')!.textContent).toBe('x');
    expect(body.querySelector('img')).toBeNull();
    expect(body.textContent).toContain('<img src=x onerror=alert(1)>');
    // only whole sentences are spoken
    expect(live.textContent).toBe('Hello **big** `x` <img src=x onerror=alert(1)>.');
    el.push('More');
    el.finish();
    expect(dones).toEqual([{ text: 'Hello **big** `x` <img src=x onerror=alert(1)>. More' }]);
    expect(el.state).toBe('done');
    expect(live.textContent).toBe('回答完毕');
    expect([stopBtn.hidden, copyBtn.hidden, retryBtn.hidden]).toEqual([true, false, false]);
    expect(body.getAttribute('aria-busy')).toBe('false');
    // nothing more after the end
    el.push('late');
    expect(el.text).not.toContain('late');
    retryBtn.click();
    expect(retries.length).toBe(1);
    // copying with no clipboard says so on the button
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    copyBtn.click();
    await wait(0);
    expect(copyBtn.textContent).toBe('复制 ✕');
    const writes: string[] = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => void writes.push(t) }, configurable: true });
    const copies = events(el, 'copy');
    copyBtn.click();
    await wait(0);
    expect(writes).toEqual([el.text]);
    expect(copies).toEqual([{ text: el.text }]);
    expect(copyBtn.textContent).toBe('已复制');
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    // stop keeps what arrived
    el.reset();
    expect(body.textContent).toBe('');
    el.push('Half an answer');
    stopBtn.click();
    expect(stops).toEqual([{ text: 'Half an answer' }]);
    expect(el.state).toBe('stopped');
    expect(live.textContent).toBe('已停止');
    // a failure shows the message as text, in an alert
    el.reset();
    el.push('x');
    el.fail('<b>timeout</b>');
    const error = el.querySelector('.usa-ai-error') as HTMLElement;
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.hidden).toBe(false);
    expect(error.textContent).toBe('<b>timeout</b>');
    expect(error.querySelector('b')).toBeNull();
    el.reset();
    el.fail();
    expect(error.textContent).toBe('出错了');
    // text already inside is a finished answer
    const ready = mount<any>('<mo-ai-stream>Already **here**.</mo-ai-stream>');
    expect(ready.state).toBe('done');
    expect(ready.text).toBe('Already **here**.');
    expect(ready.querySelector('.usa-ai-body strong')!.textContent).toBe('here');
  });

  it('generation-queue shows states in words, cancels, retries, removes and reorders from the keyboard', () => {
    const jobs = JSON.stringify([
      { id: 'a', title: 'Poster', state: 'running', progress: 0.5 },
      { id: 'b', title: '<i>Icon</i>', state: 'queued' },
      { id: 'c', title: 'Avatar', state: 'done' },
      { id: 'd', title: 'Cover', state: 'failed', detail: 'Timed out' },
    ]);
    const el = mount<any>(`<mo-generation-queue states="排队中,生成中,已完成,失败,已取消" cancel-label="取消" retry-label="重试" remove-label="移除" progress-label="总进度" move-label="移动 {title}，第 {n} 位，共 {total} 个" moved-label="{title} 移到第 {n} 位" removed-label="已移除 {title}" label="队列" jobs='${jobs}'></mo-generation-queue>`);
    const changes = events(el, 'change');
    const cancels = events(el, 'cancel');
    const retries = events(el, 'retry');
    const removes = events(el, 'remove');
    const reorders = events(el, 'reorder');
    const root = el.querySelector('.usa-queue')!;
    const live = el.querySelector('.usa-sp-sr')!;
    expect(root.getAttribute('aria-label')).toBe('队列');
    const rows = () => [...el.querySelectorAll('li.usa-queue-row')] as HTMLElement[];
    expect(rows().map((r) => r.dataset.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(rows().map((r) => r.querySelector('.usa-queue-badge')!.textContent)).toEqual(['生成中', '排队中', '已完成', '失败']);
    // titles are text, never markup
    expect(rows()[1].querySelector('.usa-queue-title')!.textContent).toBe('<i>Icon</i>');
    expect(rows()[1].querySelector('i')).toBeNull();
    expect(rows()[3].querySelector('.usa-queue-detail')!.textContent).toBe('Timed out');
    const bar = rows()[0].querySelector('.usa-queue-bar')!;
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
    expect(bar.getAttribute('aria-label')).toBe('Poster · 总进度');
    // overall: (0.5 + 0 + 1 + 0) / 4
    const total = el.querySelector('.usa-queue-total')!;
    expect(total.getAttribute('aria-label')).toBe('总进度');
    expect(total.getAttribute('aria-valuenow')).toBe('38');
    expect(el.querySelector('.usa-queue-summary')!.textContent).toBe('1 生成中 · 1 排队中 · 1 失败 · 1 已完成');
    const act = (id: string) => el.querySelector(`li[data-id="${id}"] .usa-queue-act:not(.usa-queue-x)`) as HTMLButtonElement;
    expect([act('a').textContent, act('c').textContent, act('d').textContent]).toEqual(['取消', '移除', '重试']);
    expect(act('a').getAttribute('aria-label')).toBe('取消 Poster');
    expect(rows()[0].querySelector('.usa-queue-handle')!.getAttribute('aria-label')).toBe('移动 Poster，第 1 位，共 4 个');
    act('a').click();
    expect(cancels).toEqual([{ id: 'a' }]);
    expect(el.jobs[0].state).toBe('cancelled');
    expect(rows()[0].querySelector('.usa-queue-badge')!.textContent).toBe('已取消');
    expect(changes.length).toBe(1);
    act('d').click();
    expect(retries).toEqual([{ id: 'd' }]);
    expect(el.jobs[3]).toMatchObject({ state: 'queued', progress: 0 });
    // a cancelled usa:remove keeps the row
    el.addEventListener('usa:remove', (e: Event) => e.preventDefault(), { once: true });
    act('c').click();
    expect(rows().length).toBe(4);
    act('c').click();
    expect(removes).toEqual([{ id: 'c' }, { id: 'c' }]);
    expect(rows().map((r) => r.dataset.id)).toEqual(['a', 'b', 'd']);
    expect(live.textContent).toBe('已移除 Avatar');
    const handle = rows()[0].querySelector('.usa-queue-handle') as HTMLButtonElement;
    key(handle, 'ArrowDown');
    expect(reorders).toEqual([{ order: ['b', 'a', 'd'], id: 'a', from: 0, to: 1 }]);
    expect(live.textContent).toBe('Poster 移到第 2 位');
    expect(document.activeElement).toBe(handle);
    key(handle, 'End');
    expect(reorders.at(-1)).toEqual({ order: ['b', 'd', 'a'], id: 'a', from: 1, to: 2 });
    key(handle, 'ArrowDown');
    expect(reorders.length).toBe(2);
    // script updates
    el.updateJob('b', { state: 'done' });
    expect(live.textContent).toBe('<i>Icon</i>: 已完成');
    el.addJob({ id: 'e', title: 'New', state: 'queued' });
    expect(rows().map((r) => r.dataset.id)).toEqual(['b', 'd', 'a', 'e']);
    el.removeJob('e');
    el.jobs = [];
    expect((el.querySelector('.usa-queue-empty') as HTMLElement).hidden).toBe(false);
    expect((total as HTMLElement).hidden).toBe(true);
    // bad JSON is an empty queue, not an error
    const bad = mount<any>(`<mo-generation-queue jobs='{"oops'></mo-generation-queue>`);
    expect(bad.jobs).toEqual([]);
    expect(bad.querySelector('.usa-queue-empty')!.textContent).toBe('Nothing in the queue');
  });

  it('node-canvas wires from the keyboard, refuses loops, self links and bad ports, and removes wires', () => {
    const graph = JSON.stringify({
      nodes: [
        { id: 'a', title: 'Prompt', x: 0, y: 0, outputs: ['text'] },
        { id: 'b', title: 'Model', x: 200, y: 0, inputs: ['text'], outputs: ['image'] },
        { id: 'c', title: 'Upscale', x: 400, y: 0, inputs: ['image'], outputs: ['image'] },
      ],
      edges: [{ from: 'a', out: 'text', to: 'b', in: 'text' }],
    });
    const el = mount<any>(`<mo-node-canvas grid="10" label="流程" loop-label="会形成环" self-label="不能连自己" input-label="{node} 的输入 {port}" connecting-label="从 {node} {port} 开始连线" graph='${graph}'></mo-node-canvas>`);
    const connects = events(el, 'connect');
    const rejects = events(el, 'reject');
    const disconnects = events(el, 'disconnect');
    const moves = events(el, 'move');
    const changes = events(el, 'change');
    const view = el.querySelector('.usa-nodes-view') as HTMLElement;
    const live = el.querySelector('.usa-sp-sr')!;
    expect(view.getAttribute('role')).toBe('group');
    expect(view.getAttribute('aria-label')).toBe('流程');
    expect(el.querySelectorAll('.usa-node').length).toBe(3);
    const port = (node: string, side: 'in' | 'out', name: string) => el.querySelector(`.usa-port-${side}[data-node="${node}"][data-port="${name}"]`) as HTMLButtonElement;
    expect(port('b', 'in', 'text').getAttribute('aria-label')).toBe('Model 的输入 text');
    expect(port('b', 'out', 'image').getAttribute('aria-label')).toBe('Output image of Model');
    expect(el.querySelectorAll('path.usa-wire').length).toBe(1);
    expect(port('b', 'in', 'text').hasAttribute('data-linked')).toBe(true);
    // an input first asks for an output
    port('c', 'in', 'image').click();
    expect(live.textContent).toBe('Choose an output first, then this input');
    // output, then input: a wire
    port('b', 'out', 'image').click();
    expect(live.textContent).toBe('从 Model image 开始连线');
    expect(el.querySelector('.usa-nodes')!.hasAttribute('data-connecting')).toBe(true);
    port('c', 'in', 'image').click();
    expect(connects).toEqual([{ edge: { from: 'b', out: 'image', to: 'c', in: 'image' }, replaced: null }]);
    expect(el.graph.edges.length).toBe(2);
    expect(JSON.parse(el.getAttribute('graph')).edges.length).toBe(2);
    expect(changes.length).toBe(1);
    // c → c and c → b → … → c are refused; from the ports the reason is said in words
    expect(el.connect({ from: 'c', out: 'image', to: 'c', in: 'image' })).toBe(false);
    expect(rejects.at(-1)).toEqual({ reason: 'self', from: 'c', to: 'c' });
    port('c', 'out', 'image').click();
    port('c', 'in', 'image').click();
    expect(rejects.at(-1)).toEqual({ reason: 'self', from: 'c', to: 'c' });
    expect(live.textContent).toBe('不能连自己');
    const loop = JSON.parse(JSON.stringify(el.graph));
    loop.nodes[0].inputs = ['image'];
    el.graph = loop;
    expect(el.connect({ from: 'c', out: 'image', to: 'a', in: 'image' })).toBe(false);
    expect(rejects.at(-1)).toEqual({ reason: 'cycle', from: 'c', to: 'a' });
    port('c', 'out', 'image').click();
    port('a', 'in', 'image').click();
    expect(rejects.at(-1)).toEqual({ reason: 'cycle', from: 'c', to: 'a' });
    expect(live.textContent).toBe('会形成环');
    expect(connects.length).toBe(1);
    expect(el.connect({ from: 'a', out: 'text', to: 'b', in: 'text' })).toBe(false);
    expect(rejects.at(-1).reason).toBe('duplicate');
    expect(el.connect({ from: 'a', out: 'nope', to: 'b', in: 'text' })).toBe(false);
    expect(rejects.at(-1).reason).toBe('invalid');
    // Escape cancels a connection under way
    port('a', 'out', 'text').click();
    key(port('a', 'out', 'text'), 'Escape');
    expect(live.textContent).toBe('Connection cancelled');
    expect(el.querySelector('.usa-nodes')!.hasAttribute('data-connecting')).toBe(false);
    // a wire is a button that Delete removes
    const w = el.querySelector('path.usa-wire') as SVGPathElement;
    expect(w.getAttribute('role')).toBe('button');
    expect(w.getAttribute('aria-label')).toBe('Connection from Prompt text to Model text. Press Delete to remove.');
    key(w, 'Delete');
    expect(disconnects).toEqual([{ edge: { from: 'a', out: 'text', to: 'b', in: 'text' } }]);
    expect(el.graph.edges).toEqual([{ from: 'b', out: 'image', to: 'c', in: 'image' }]);
    // a node title moves the node on the grid
    const title = el.querySelector('.usa-node[data-id="b"] .usa-node-title') as HTMLButtonElement;
    key(title, 'ArrowRight');
    expect(moves).toEqual([{ id: 'b', x: 210, y: 0 }]);
    key(title, 'ArrowDown', { shiftKey: true });
    expect(moves.at(-1)).toEqual({ id: 'b', x: 210, y: 40 });
    // the view keys pan and zoom
    key(view, '+');
    expect(el.querySelector('.usa-nodes-zoom')!.textContent).toBe('120%');
    // bad JSON is an empty canvas
    const empty = mount<any>(`<mo-node-canvas graph="{oops"></mo-node-canvas>`);
    expect(empty.graph).toEqual({ nodes: [], edges: [] });
    expect(empty.querySelector('button.usa-nodes-btn')!.textContent).toBe('Fit');
  });

  it('clip-trimmer trims by keys, plays the selection and speaks its times', () => {
    const el = mount<any>('<mo-clip-trimmer duration="10" start="2" end="6" label="片段" start-label="起点" end-label="终点" playhead-label="播放头" play-label="播放选区" pause-label="暂停" zoom-in-label="放大" zoom-out-label="缩小"></mo-clip-trimmer>');
    const trims = events(el, 'trim');
    const inputs = events(el, 'input');
    const seeks = events(el, 'seek');
    const plays = events(el, 'play');
    const pauses = events(el, 'pause');
    const root = el.querySelector('.usa-trim') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('片段');
    const [hStart, hEnd] = [...el.querySelectorAll('.usa-trim-handle')] as HTMLElement[];
    const head = el.querySelector('.usa-trim-head') as HTMLElement;
    const play = el.querySelector('button.usa-trim-play') as HTMLButtonElement;
    const [zoomOut, zoomIn] = [...el.querySelectorAll('button.usa-trim-zoom')] as HTMLButtonElement[];
    expect([hStart, hEnd, head].map((h) => [h.getAttribute('role'), h.getAttribute('aria-label')])).toEqual([['slider', '起点'], ['slider', '终点'], ['slider', '播放头']]);
    expect([zoomOut.getAttribute('aria-label'), zoomIn.getAttribute('aria-label'), zoomOut.disabled]).toEqual(['缩小', '放大', true]);
    expect(play.getAttribute('aria-label')).toBe('播放选区');
    expect(hStart.getAttribute('aria-valuetext')).toBe('0:02.0');
    expect(hStart.getAttribute('aria-valuemax')).toBe('5.5');
    expect(el.querySelector('.usa-trim-read')!.textContent).toBe('0:02.0 – 0:06.0 · 0:04.0');
    expect([el.start, el.end, el.duration]).toEqual([2, 6, 10]);
    key(hStart, 'ArrowRight');
    expect(inputs).toEqual([{ start: 2.1, end: 6 }]);
    expect(trims).toEqual([{ start: 2.1, end: 6 }]);
    expect(el.getAttribute('start')).toBe('2.1');
    key(hEnd, 'End');
    expect(trims.at(-1)).toEqual({ start: 2.1, end: 10 });
    // the start never passes the end less the shortest clip
    key(hStart, 'End');
    expect(trims.at(-1)).toEqual({ start: 9.5, end: 10 });
    key(hStart, 'Home');
    expect(trims.at(-1)).toEqual({ start: 0, end: 10 });
    // the head was carried along with the start handle; Home puts it back at zero, PageUp moves 5 seconds
    key(head, 'Home');
    key(head, 'PageUp');
    expect(seeks).toEqual([{ time: 0 }, { time: 5 }]);
    expect(head.getAttribute('aria-valuetext')).toBe('0:05.0');
    key(root, ' ');
    expect(plays).toEqual([{}]);
    expect(play.getAttribute('aria-label')).toBe('暂停');
    expect(root.hasAttribute('data-playing')).toBe(true);
    play.click();
    expect(pauses).toEqual([{}]);
    expect(play.getAttribute('aria-label')).toBe('播放选区');
    el.setRange(4, 3);
    expect([el.start, el.end]).toEqual([4, 4.5]);
    window.dispatchEvent(new Event('blur'));
  });

  it('contextual-toolbar appears over a selection inside it, runs actions and closes with Escape', async () => {
    const proto = Range.prototype as any;
    const had = { rects: proto.getClientRects, box: proto.getBoundingClientRect };
    const zero = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
    proto.getClientRects = () => [];
    proto.getBoundingClientRect = () => zero;
    try {
      const el = mount<any>('<mo-contextual-toolbar actions="copy:复制,quote:引用,ask:问 AI,<b>x</b>:Bold,quote:dup" label="文字操作"><p id="t">Hello world</p></mo-contextual-toolbar>');
      const opens = events(el, 'open');
      const closes = events(el, 'close');
      const actions = events(el, 'action');
      const bar = el.querySelector('.usa-ctx-bar') as HTMLElement;
      expect(bar.getAttribute('role')).toBe('toolbar');
      expect(bar.getAttribute('aria-label')).toBe('文字操作');
      expect(bar.hidden).toBe(true);
      const buttons = [...bar.querySelectorAll('button.usa-ctx-btn')] as HTMLButtonElement[];
      // ids cleaned, duplicates dropped, labels only ever text
      expect(buttons.map((b) => b.dataset.action)).toEqual(['copy', 'quote', 'ask', 'bxb']);
      expect(buttons.map((b) => b.textContent)).toEqual(['复制', '引用', '问 AI', 'Bold']);
      expect(bar.querySelector('b')).toBeNull();
      expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
      expect(el.selectedText).toBe('');
      const text = el.querySelector('#t')!.firstChild as Text;
      const range = document.createRange();
      range.setStart(text, 6);
      range.setEnd(text, 11);
      const sel = getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
      await wait(60);
      expect(opens).toEqual([{ text: 'world' }]);
      expect(bar.hidden).toBe(false);
      expect(el.selectedText).toBe('world');
      buttons[1].click();
      expect(actions).toEqual([{ action: 'quote', text: 'world' }]);
      buttons[0].focus();
      key(buttons[0], 'ArrowRight');
      expect(document.activeElement).toBe(buttons[1]);
      expect(buttons.map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1]);
      key(buttons[1], 'Escape');
      expect(closes).toEqual([{}]);
      expect(bar.hidden).toBe(true);
      el.close();
      expect(closes.length).toBe(1);
      // a selection outside the element never opens it
      const outside = document.createElement('p');
      outside.textContent = 'Elsewhere';
      document.body.append(outside);
      const r2 = document.createRange();
      r2.selectNodeContents(outside);
      sel.removeAllRanges();
      sel.addRange(r2);
      document.dispatchEvent(new Event('selectionchange'));
      await wait(60);
      expect(opens.length).toBe(1);
      sel.removeAllRanges();
    } finally {
      proto.getClientRects = had.rects;
      proto.getBoundingClientRect = had.box;
    }
  });

  it('turntable starts, stops, seeks by the arm and refuses unsafe media URLs', () => {
    const el = mount<any>('<mo-turntable track="Side A" artist="Nobody" duration="120" label="唱机" start-label="开始" stop-label="停止" speed-label="转速" arm-label="唱臂"></mo-turntable>');
    const plays = events(el, 'play');
    const pauses = events(el, 'pause');
    const seeks = events(el, 'seek');
    const root = el.querySelector('.usa-deck') as HTMLElement;
    const power = el.querySelector('button.usa-deck-power') as HTMLButtonElement;
    const arm = el.querySelector('.usa-deck-arm') as HTMLElement;
    const speeds = [...el.querySelectorAll('button.usa-deck-speed')] as HTMLButtonElement[];
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('唱机');
    // `track`, not `title`: the player gets no tooltip
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.querySelector('.usa-deck-title')!.textContent).toBe('Side A');
    expect(el.querySelector('.usa-deck-label-text')!.textContent).toBe('Side A');
    expect(el.querySelector('.usa-deck-speeds')!.getAttribute('aria-label')).toBe('转速');
    expect(arm.getAttribute('role')).toBe('slider');
    expect(arm.getAttribute('aria-label')).toBe('唱臂');
    expect(arm.getAttribute('aria-valuemax')).toBe('120');
    expect(power.textContent).toBe('开始');
    expect(power.getAttribute('aria-pressed')).toBe('false');
    expect(speeds.map((b) => b.getAttribute('aria-checked'))).toEqual(['true', 'false']);
    power.click();
    expect(plays).toEqual([{}]);
    expect(el.playing).toBe(true);
    expect(power.textContent).toBe('停止');
    expect(power.getAttribute('aria-pressed')).toBe('true');
    // reduced motion: the arm swings straight onto the lead-in groove
    expect(arm.style.transform).toBe(`rotate(${ARM_START.toFixed(2)}deg)`);
    key(arm, 'ArrowRight');
    expect(seeks).toEqual([{ time: 5 }]);
    expect(arm.getAttribute('aria-valuenow')).toBe('5');
    key(arm, 'End');
    expect(seeks.at(-1)).toEqual({ time: 119 });
    el.seek(-20);
    expect(el.currentTime).toBe(0);
    speeds[1].click();
    expect(speeds.map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'true']);
    power.click();
    expect(pauses).toEqual([{}]);
    expect(el.playing).toBe(false);
    expect(arm.style.transform).toBe(`rotate(${ARM_REST.toFixed(2)}deg)`);
    // unsafe cover and src are dropped: the label shows the track name and no image loads
    const bad = mount<any>('<mo-turntable src="javascript:alert(1)" cover="javascript:alert(2)" track="X"></mo-turntable>');
    expect(bad.querySelector('img')).toBeNull();
    expect(bad.querySelector('.usa-deck-label-text')!.textContent).toBe('X');
    const good = mount<any>('<mo-turntable cover="data:image/png;base64,AAAA"></mo-turntable>');
    const img = good.querySelector('img.usa-deck-cover') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(img.alt).toBe('');
    expect(good.querySelector('.usa-deck-title')!.textContent).toBe('Untitled');
  });
});
