import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  coverRadius, splashes, petalPose, leafTurn, tideLevel, wavePath, slosh, cairn, stepRating, dominoLean, dominoRest, dominoDelay,
  coinRotation, coinSide, parseSide,
} from '../src/components/widgets/moments-kit-22';
import { components as cat } from '../showcase/catalog/guanmo.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';
import { fireAll } from './setup';

const TAGS = ['ink-switch', 'bloom-toggle', 'rocker-switch', 'leaf-tabs', 'tide-progress', 'pebble-rating', 'domino-row', 'flip-coin'];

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

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.22 UI Moments helpers', () => {
  it('coverRadius reaches the farthest corner and splashes fan out behind the thumb', () => {
    expect(coverRadius(0, 10, 100, 20)).toBe(100.5);
    expect(coverRadius(50, 10, 100, 20)).toBe(50.99);
    expect(coverRadius(NaN, NaN, 10, 10)).toBe(14.14);
    const s = splashes(4, 1);
    expect(s).toHaveLength(4);
    for (const d of s) {
      expect(d.x).toBeLessThanOrEqual(0.2);
      expect(Math.hypot(d.x, d.y)).toBeCloseTo(1, 0);
      expect(d.size).toBeGreaterThan(0.3);
    }
    expect(splashes(99)).toHaveLength(8);
    expect(splashes(-1)).toEqual([]);
  });

  it('petalPose opens the petals one after another and lets an overshoot through', () => {
    expect(petalPose(0, 6, 0)).toEqual({ angle: 0, open: 0, scale: 0.35 });
    expect(petalPose(3, 6, 1)).toEqual({ angle: 180, open: 1, scale: 1 });
    for (let i = 0; i < 6; i++) expect(petalPose(i, 6, 1).open).toBe(1);
    // halfway the first petal is further open than the last
    expect(petalPose(0, 6, 0.5).open).toBeGreaterThan(petalPose(5, 6, 0.5).open);
    expect(petalPose(5, 6, 0.3).open).toBe(0);
    expect(petalPose(2, 6, 1.1).open).toBe(1.1);
    expect(petalPose(2, 6, 9).open).toBe(1.25);
    expect(petalPose(1, 5, 1).angle).toBe(72);
  });

  it('leafTurn, tideLevel, wavePath and slosh', () => {
    expect(leafTurn(0, 2)).toBe(1);
    expect(leafTurn(2, 0)).toBe(-1);
    expect(leafTurn(1, 1)).toBe(0);
    expect(tideLevel(50)).toBe(0.5);
    expect(tideLevel(150, 100)).toBe(1);
    expect(tideLevel(-5)).toBe(0);
    expect(tideLevel(3, 0)).toBe(0);
    expect(tideLevel(3, 6)).toBe(0.5);
    const flat = wavePath(0.5, 0, 0, 100, 100, 1.5, 4);
    expect(flat).toBe('M0 100 L0 50 L25 50 L50 50 L75 50 L100 50 L100 100 Z');
    // the surface moves with the phase but flattens at empty and full
    expect(wavePath(0.5, 4, 0)).not.toBe(wavePath(0.5, 4, 1));
    expect(wavePath(1, 4, 1, 100, 100, 1.5, 4)).toBe('M0 100 L0 0 L25 0 L50 0 L75 0 L100 0 L100 100 Z');
    expect(wavePath(0, 4, 1, 100, 100, 1.5, 4)).toBe('M0 100 L0 100 L25 100 L50 100 L75 100 L100 100 L100 100 Z');
    for (const pt of wavePath(0.5, 4, 2).match(/[\d.]+ [\d.-]+/g)!) {
      const y = Number(pt.split(' ')[1]);
      expect(y).toBeGreaterThanOrEqual(46);
      expect(y).toBeLessThanOrEqual(100);
    }
    expect(slosh(0)).toBe(0);
    expect(slosh(0.5)).toBe(7);
    expect(slosh(-3)).toBe(9);
  });

  it('cairn stacks smaller stones on bigger ones and stepRating keeps whole steps', () => {
    const c = cairn(5);
    expect(c).toHaveLength(5);
    expect(c[0].w).toBe(64);
    for (let i = 1; i < 5; i++) {
      expect(c[i].w).toBeLessThan(c[i - 1].w);
      expect(c[i].y).toBeGreaterThan(c[i - 1].y);
    }
    expect(c[0].x).toBe(0);
    expect(c[0].y).toBeCloseTo(c[0].h / 2);
    expect(cairn(99)).toHaveLength(10);
    expect(stepRating(3.6, 5)).toBe(4);
    expect(stepRating(9, 5)).toBe(5);
    expect(stepRating(-2, 5)).toBe(0);
    expect(stepRating(NaN, 5)).toBe(0);
  });

  it('dominoLean, dominoRest and dominoDelay', () => {
    expect(dominoLean(0, 36)).toBe(0);
    expect(dominoLean(18, 36)).toBe(30);
    expect(dominoLean(36, 36)).toBe(90);
    expect(dominoLean(99, 36)).toBe(90);
    expect(dominoRest(4, 18, 36)).toEqual([30, 30, 30, 90]);
    expect(dominoRest(1, 18, 36)).toEqual([90]);
    expect(dominoDelay(0)).toBe(0);
    expect(dominoDelay(1)).toBe(90);
    expect(dominoDelay(2)).toBe(176);
    // the run speeds up: each gap is no longer than the one before (1 ms of rounding aside), down to a floor
    for (let i = 2; i < 16; i++) expect(dominoDelay(i) - dominoDelay(i - 1)).toBeLessThanOrEqual(dominoDelay(i - 1) - dominoDelay(i - 2) + 1);
    expect(dominoDelay(15) - dominoDelay(14)).toBeGreaterThanOrEqual(49);
  });

  it('coinRotation turns at least the asked spins and lands on the side; coinSide reads it', () => {
    expect(coinRotation(0, 'heads', 4)).toBe(1440);
    expect(coinRotation(0, 'tails', 4)).toBe(1620);
    expect(coinRotation(1620, 'heads', 4)).toBe(3240);
    for (const from of [0, 180, 725, 1620])
      for (const side of ['heads', 'tails'] as const) {
        const to = coinRotation(from, side, 5);
        expect(to - from).toBeGreaterThanOrEqual(1800);
        expect(coinSide(to)).toBe(side);
      }
    expect(coinSide(-180)).toBe('tails');
    expect(parseSide(' TAILS ')).toBe('tails');
    expect(parseSide('edge')).toBe('heads');
  });
});

describe('17.22 UI Moments parts', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.22');
  });

  it('registers eight widgets under 17.22 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.22']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs, crediting 观默', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/guanmo.html');
    const doc = read('docs/ui-moments-17-22.md');
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.22');
      expect(c.gallery.url).toBe('https://guanmo-ai.github.io/ui-moments/');
      expect(page, c.id).toContain(`「${c.gallery.name.zh} ${c.gallery.name.en}」`);
      for (const p of c.inspiration) {
        expect(p.handle).toBe('guanmo_ai');
        expect(p.url).toMatch(/^https:\/\/x\.com\/guanmo_ai\/status\/\d+$/);
        expect(page).toContain(p.url);
        expect(doc).toContain(p.url);
      }
    }
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const name of TAGS) {
      expect(store.has(name), name).toBe(true);
      expect(page).toContain(`<mo-${name}`);
      expect(doc).toContain(`mo-${name}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(page.match(/<aside class="credit"/g)?.length).toBeGreaterThanOrEqual(8);
    for (const a of page.match(/<a href="https:\/\/(x\.com|guanmo-ai\.github\.io)[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    expect(read('showcase/index.html')).toContain('./guanmo.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'guanmo');
    // 17.23 put its own tab first; this one follows it
    expect((COLLECTIONS as any[])[13]).toBe(tab);
    expect(tab.page).toBe('./guanmo.html');
    expect(tab.items.length).toBe(8);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/guanmo.html');
    expect(read('CHANGELOG.md')).toContain('17.22 UI Moments parts');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-ink-switch');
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

  it('the three switches are real switches that toggle by click and property', () => {
    for (const name of ['ink-switch', 'bloom-toggle', 'rocker-switch']) {
      const el = mount<any>(`<mo-${name} label="Lamp"></mo-${name}>`);
      const changes = events(el, 'change');
      const sw = el.querySelector('[role="switch"]') as HTMLButtonElement;
      expect(sw.tagName, name).toBe('BUTTON');
      expect(sw.getAttribute('aria-checked'), name).toBe('false');
      expect(sw.textContent, name).toContain('Lamp');
      sw.click();
      expect(el.checked, name).toBe(true);
      expect(sw.getAttribute('aria-checked'), name).toBe('true');
      el.checked = false;
      el.checked = false;
      expect(changes, name).toEqual([{ checked: true }, { checked: false }]);
      // a property survives an unrelated re-render; disabled reaches the button
      el.checked = true;
      el.setAttribute('disabled', '');
      expect(el.querySelector('[role="switch"]').disabled, name).toBe(true);
      expect(el.checked, name).toBe(true);
      const hidden = mount<any>(`<mo-${name} label="Quiet" hide-label checked></mo-${name}>`);
      const hs = hidden.querySelector('[role="switch"]') as HTMLElement;
      expect(hs.getAttribute('aria-label'), name).toBe('Quiet');
      expect(hs.getAttribute('aria-checked'), name).toBe('true');
    }
    const bloom = mount<any>('<mo-bloom-toggle petals="12"></mo-bloom-toggle>');
    expect(bloom.querySelectorAll('.usa-bloom-petal')).toHaveLength(8);
    const rocker = mount<any>('<mo-rocker-switch on-label="ON" off-label="OFF"></mo-rocker-switch>');
    expect(rocker.querySelector('.usa-rocker-paddle')!.textContent).toBe('ONOFF');
  });

  it('leaf-tabs is a tab list over panels that stay in place', () => {
    const el = mount<any>('<mo-leaf-tabs label="Book"><div data-tab="One">1</div><div data-tab="Two">2</div><div data-tab="Three">3</div></mo-leaf-tabs>');
    const changes = events(el, 'change');
    const tabs = [...el.querySelectorAll('[role="tab"]')] as HTMLElement[];
    const panels = [...el.querySelectorAll(':scope > [data-tab]')] as HTMLElement[];
    expect(el.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Book');
    expect(tabs.map((t) => t.textContent)).toEqual(['One', 'Two', 'Three']);
    expect(panels.map((p) => p.hidden)).toEqual([false, true, true]);
    expect(tabs[1].getAttribute('aria-controls')).toBe(panels[1].id);
    key(tabs[0], 'ArrowRight');
    expect(el.index).toBe(1);
    expect(document.activeElement).toBe(tabs[1]);
    expect(panels.map((p) => p.hidden)).toEqual([true, false, true]);
    key(tabs[1], 'End');
    tabs[0].click();
    el.index = 2;
    expect(changes).toEqual([{ index: 1, label: 'Two' }, { index: 2, label: 'Three' }, { index: 0, label: 'One' }, { index: 2, label: 'Three' }]);
    expect(el.count).toBe(3);
    el.remove();
    expect(panels.map((p) => [p.getAttribute('role'), p.hidden, p.id])).toEqual([[null, false, ''], [null, false, ''], [null, false, '']]);
  });

  it('tide-progress is a progressbar that moves its water in place and reports when it fills up', () => {
    const el = mount<any>('<mo-tide-progress value="25" label="Upload"></mo-tide-progress>');
    const done = events(el, 'complete');
    const bar = el.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-label')).toBe('Upload');
    expect(bar.getAttribute('aria-valuenow')).toBe('25');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuetext')).toBe('25%');
    expect(el.querySelector('.usa-tide-value')!.textContent).toBe('25%');
    // under reduced motion the surface is flat at the level
    expect(el.querySelector('.usa-tide-front')!.getAttribute('d')).toContain('L50 75');
    el.setAttribute('value', '60');
    expect(el.querySelector('[role="progressbar"]')).toBe(bar);
    expect(bar.getAttribute('aria-valuenow')).toBe('60');
    el.value = 100;
    expect(done).toEqual([{ value: 100 }]);
    el.value = 120;
    expect(done).toHaveLength(1);
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    el.max = 200;
    expect(bar.getAttribute('aria-valuetext')).toBe('60%');
    el.value = 50;
    el.value = 200;
    expect(done).toHaveLength(2);
    fireAll([el], false);
    const flat = mount<any>('<mo-tide-progress shape="bar" value="10" hide-value></mo-tide-progress>');
    expect(flat.querySelector('.usa-tide')!.getAttribute('data-shape')).toBe('bar');
    expect(flat.querySelector('.usa-tide-value')).toBeNull();
    expect(flat.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 300 40');
  });

  it('pebble-rating is a slider that stacks a stone per step', () => {
    const el = mount<any>('<mo-pebble-rating value="2" label="Calm" show-value></mo-pebble-rating>');
    const changes = events(el, 'change');
    const slider = el.querySelector('[role="slider"]') as HTMLElement;
    const stones = [...el.querySelectorAll('.usa-pebble-stone')] as HTMLElement[];
    expect(slider.getAttribute('aria-label')).toBe('Calm');
    expect(slider.getAttribute('aria-valuenow')).toBe('2');
    expect(slider.getAttribute('aria-valuetext')).toBe('2 of 5');
    expect(slider.tabIndex).toBe(0);
    expect(stones).toHaveLength(5);
    expect(stones.map((s) => s.hasAttribute('data-on'))).toEqual([true, true, false, false, false]);
    expect(el.querySelector('.usa-pebble-value')!.textContent).toBe('2 / 5');
    key(slider, 'ArrowRight');
    key(slider, 'End');
    key(slider, '1');
    key(slider, 'Home');
    stones[3].click();
    stones[3].click();
    el.value = 9;
    expect(changes).toEqual([{ value: 3 }, { value: 5 }, { value: 1 }, { value: 0 }, { value: 4 }, { value: 3 }, { value: 5 }]);
    expect(stones.map((s) => s.hasAttribute('data-on'))).toEqual([true, true, true, true, true]);
    const ro = mount<any>('<mo-pebble-rating value="1" max="3" readonly></mo-pebble-rating>');
    const rs = ro.querySelector('[role="slider"]') as HTMLElement;
    expect(rs.getAttribute('aria-readonly')).toBe('true');
    key(rs, 'ArrowRight');
    expect(ro.value).toBe(1);
    expect(ro.querySelectorAll('.usa-pebble-stone')).toHaveLength(3);
    const off = mount<any>('<mo-pebble-rating disabled></mo-pebble-rating>');
    expect(off.querySelector('[role="slider"]')!.hasAttribute('tabindex')).toBe(false);
  });

  it('domino-row is a toggle button that topples the row and stands it back up', () => {
    const el = mount<any>('<mo-domino-row count="6" label="Run" done-label="Done"></mo-domino-row>');
    const changes = events(el, 'change');
    const done = events(el, 'complete');
    const btn = el.querySelector('button') as HTMLButtonElement;
    const tiles = [...el.querySelectorAll('.usa-domino-tile')] as HTMLElement[];
    expect(tiles).toHaveLength(6);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toBe('Run');
    expect(tiles.every((t) => t.style.getPropertyValue('--a') === '0deg')).toBe(true);
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toBe('Done');
    // reduced motion: the row is down at once, every tile leaning and the last one flat
    const angles = tiles.map((t) => parseFloat(t.style.getPropertyValue('--a')));
    expect(angles[5]).toBe(90);
    for (const a of angles.slice(0, 5)) expect(a).toBeGreaterThan(0);
    el.pressed = false;
    expect(tiles.every((t) => t.style.getPropertyValue('--a') === '0deg')).toBe(true);
    expect(changes).toEqual([{ pressed: true }, { pressed: false }]);
    expect(done).toEqual([{ pressed: true }, { pressed: false }]);
    expect(mount<any>('<mo-domino-row count="40"></mo-domino-row>').querySelectorAll('.usa-domino-tile')).toHaveLength(16);
  });

  it('flip-coin lands on the side asked for, or a random one, and announces it', () => {
    const el = mount<any>('<mo-flip-coin heads="正" tails="反" heads-label="正面" tails-label="反面" label="抛硬币"></mo-flip-coin>');
    const flips = events(el, 'flip');
    const btn = el.querySelector('button') as HTMLButtonElement;
    const status = el.querySelector('[role="status"]') as HTMLElement;
    expect(btn.getAttribute('aria-label')).toBe('抛硬币');
    expect(el.value).toBe('heads');
    expect(el.querySelector('.usa-coin-result')!.textContent).toBe('正面');
    el.toss('tails');
    expect(el.value).toBe('tails');
    expect(status.textContent).toBe('反面');
    el.toss('heads');
    expect(el.value).toBe('heads');
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    btn.click();
    expect(el.value).toBe('tails');
    expect(flips).toEqual([{ value: 'tails' }, { value: 'heads' }, { value: 'tails' }]);
    // the face shown matches the side: tails is a half turn on
    expect(parseFloat((el.querySelector('.usa-coin-body') as HTMLElement).style.getPropertyValue('--r')) % 360).toBe(180);
    expect(mount<any>('<mo-flip-coin value="tails"></mo-flip-coin>').value).toBe('tails');
  });
});
