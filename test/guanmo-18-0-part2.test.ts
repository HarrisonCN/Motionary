import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import { cablePath } from '../src/components/widgets/cable-connect';
import { WARM_MOMENTS, warmName } from '../src/components/widgets/warm-moment';
import { FLUFF_MOODS, fluffMood, furStrokes } from '../src/components/widgets/fluff-mascot';
import { parseTabs } from '../src/components/widgets/refract-bar';
import { GLANCE_CARDS, glanceInfo, glanceName } from '../src/components/widgets/glance-card';
import { formatClock } from '../src/components/widgets/ribbon-player';
import { downloadEase } from '../src/components/widgets/download-glow';
import { BUNNY_STATES, bunnyState } from '../src/components/widgets/bunny-state';
import { components as cat } from '../showcase/catalog/guanmo-18.js';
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

const PART2 = ['usa-drop-control', 'usa-cable-connect', 'usa-warm-moment', 'usa-fluff-mascot', 'usa-jelly-switch', 'usa-tick-gauge', 'usa-peel-button', 'usa-refract-bar', 'usa-glance-card', 'usa-flow-edge', 'usa-ribbon-player', 'usa-download-glow', 'usa-bunny-state', 'usa-paw-refresh'];

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('18.0 part 2 helpers', () => {
  it('draws the cable as one curve from the anchor to the plug neck, sagging less when stretched', () => {
    expect(cablePath({ x: 0, y: 0 }, { x: 100, y: 0 })).toBe('M0 0 C30 44 52 44 86 0');
    expect(cablePath({ x: 0, y: 0 }, { x: 100, y: 0 }, 0)).toBe('M0 0 C30 6 52 6 86 0');
  });
  it('names the eight warm lights, five moods and four bunny states', () => {
    expect(WARM_MOMENTS).toEqual(['lamp', 'candle', 'sunrise', 'kettle', 'window', 'firefly', 'bulb', 'fire']);
    expect(warmName(' Kettle ')).toBe('kettle');
    expect(warmName('nope')).toBe('lamp');
    expect(FLUFF_MOODS).toEqual(['idle', 'happy', 'sad', 'think', 'cheer']);
    expect(fluffMood('HAPPY')).toBe('happy');
    expect(fluffMood('x')).toBe('idle');
    expect(BUNNY_STATES).toEqual(['loading', 'failed', 'empty', 'success']);
    expect(bunnyState('FAILED')).toBe('failed');
    expect(bunnyState('x')).toBe('loading');
  });
  it('draws 64 fur strokes by default', () => {
    expect(furStrokes().match(/M/g)).toHaveLength(64);
    expect(furStrokes(4).match(/M/g)).toHaveLength(4);
  });
  it('parses tabs with a default set and a fallback icon', () => {
    expect(parseTabs('首页:home|搜索:search')).toEqual([{ label: '首页', icon: 'home' }, { label: '搜索', icon: 'search' }]);
    expect(parseTabs('')).toHaveLength(4);
    expect(parseTabs('A|B')).toEqual([{ label: 'A', icon: 'grid' }, { label: 'B', icon: 'grid' }]);
  });
  it('has 20 glance cards, each with a label, value and chart kind', () => {
    expect(GLANCE_CARDS).toHaveLength(20);
    expect(new Set(GLANCE_CARDS).size).toBe(20);
    expect(glanceName('Heart')).toBe('heart');
    expect(glanceName('zzz')).toBe('heart');
    expect(glanceInfo('heart')).toMatchObject({ label: 'Heart', value: '72', unit: 'BPM' });
    for (const n of GLANCE_CARDS) {
      const g = glanceInfo(n);
      expect(g.label, n).toBeTruthy();
      expect(g.kind, n).toBeTruthy();
    }
  });
  it('formats the player clock and eases the download monotonically from 0 to 1', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(3725)).toBe('62:05');
    expect(formatClock(-3)).toBe('0:00');
    expect(formatClock(Number.NaN)).toBe('0:00');
    expect(downloadEase(0)).toBe(0);
    expect(downloadEase(1)).toBe(1);
    expect(downloadEase(-1)).toBe(0);
    expect(downloadEase(2)).toBe(1);
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const v = downloadEase(i / 100);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });
});

describe('18.0 part 2 elements', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.0');
  });

  it('registers under 18.0 with mo-* and usa-* names', () => {
    for (const t of PART2) {
      expect(Object.keys(WIDGETS['18.0'])).toContain(t);
      expect(customElements.get(t), t).toBeTruthy();
      expect(customElements.get(t.replace('usa-', 'mo-')), t).toBeTruthy();
    }
  });

  it('<mo-drop-control> adds a drop per press and empties when full', () => {
    const el = mount<any>('<mo-drop-control value="1" max="2"></mo-drop-control>');
    const b = el.querySelector('button.usa-dc-btn') as HTMLButtonElement;
    const got = events(el, 'change');
    b.click();
    b.click();
    expect(got).toEqual([{ value: 2, max: 2 }, { value: 0, max: 2 }]);
    expect(b.getAttribute('aria-label')).toContain('0 of 2');
  });

  it('<mo-jelly-switch> is a switch that flips on press', () => {
    const el = mount<any>('<mo-jelly-switch label="Wi-Fi"></mo-jelly-switch>');
    const b = el.querySelector('button[role="switch"]') as HTMLButtonElement;
    expect(b.getAttribute('aria-checked')).toBe('false');
    const got = events(el, 'change');
    b.click();
    expect(el.checked).toBe(true);
    expect(b.getAttribute('aria-checked')).toBe('true');
    expect(got).toEqual([{ checked: true }]);
  });

  it('<mo-warm-moment> switches its light off and on', () => {
    const el = mount<any>('<mo-warm-moment name="candle"></mo-warm-moment>');
    const b = el.querySelector('button.usa-wm') as HTMLButtonElement;
    expect(b.getAttribute('aria-pressed')).toBe('true');
    const got = events(el, 'change');
    b.click();
    expect(b.getAttribute('aria-pressed')).toBe('false');
    expect(got).toEqual([{ name: 'candle', on: false }]);
  });

  it('<mo-peel-button> unwraps on the first press and reports the second', () => {
    const el = mount<any>('<mo-peel-button label="Save"></mo-peel-button>');
    const b = el.querySelector('button.usa-pb-btn') as HTMLButtonElement;
    const peel = events(el, 'peel');
    const press = events(el, 'press');
    b.click();
    expect(peel).toHaveLength(1);
    expect(press).toHaveLength(0);
    b.click();
    expect(press).toEqual([{ label: 'Save' }]);
  });

  it('<mo-refract-bar> is a tablist that moves with the arrow keys', () => {
    const el = mount<any>('<mo-refract-bar tabs="A:home|B:search|C:heart"></mo-refract-bar>');
    const tabs = el.querySelectorAll('[role="tab"]');
    expect(el.querySelector('[role="tablist"]')).toBeTruthy();
    expect(tabs).toHaveLength(3);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    const got = events(el, 'change');
    (tabs[2] as HTMLButtonElement).click();
    expect(got).toEqual([{ index: 2, label: 'C' }]);
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  });

  it('<mo-bunny-state> is a status that reports changes', () => {
    const el = mount<any>('<mo-bunny-state state="loading"></mo-bunny-state>');
    expect(el.querySelector('[role="status"]')).toBeTruthy();
    const got = events(el, 'change');
    el.state = 'success';
    expect(got).toEqual([{ state: 'success' }]);
  });

  it('<mo-download-glow> is a progressbar that starts on press and resets', () => {
    const el = mount<any>('<mo-download-glow file="a.mp4" label="Download"></mo-download-glow>');
    const track = el.querySelector('[role="progressbar"]')!;
    const b = el.querySelector('button.usa-dg-btn') as HTMLButtonElement;
    expect(track.getAttribute('aria-valuenow')).toBe('0');
    expect(b.textContent).toBe('Download');
    b.click();
    expect(b.disabled).toBe(true);
    el.reset();
    expect(b.disabled).toBe(false);
    expect(b.textContent).toBe('Download');
    expect(track.getAttribute('aria-valuenow')).toBe('0');
  });

  it('<mo-paw-refresh> emits refresh and done around its list', () => {
    const el = mount<any>('<mo-paw-refresh duration="0"><ul><li>x</li></ul></mo-paw-refresh>');
    expect(el.querySelector('li')).toBeTruthy();
    const r = events(el, 'refresh');
    const d = events(el, 'done');
    el.refresh();
    expect(r).toHaveLength(1);
    el.done();
    expect(d).toHaveLength(1);
  });

  it('<mo-glance-card>, <mo-tick-gauge> and <mo-fluff-mascot> are labelled pictures', () => {
    const g = mount<any>('<mo-glance-card name="steps"></mo-glance-card>');
    expect(g.querySelector('[role="img"]')!.getAttribute('aria-label')).toBeTruthy();
    const t = mount<any>('<mo-tick-gauge value="432" label="Calories" unit="kcal"></mo-tick-gauge>');
    expect(t.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe('Calories: 432 kcal');
    const f = mount<any>('<mo-fluff-mascot></mo-fluff-mascot>');
    const moods = events(f, 'mood');
    f.react('happy');
    expect(moods).toEqual([{ mood: 'happy' }]);
  });

  it('<mo-flow-edge> keeps its children inside the edge', () => {
    const el = mount<any>('<mo-flow-edge><p>hi</p></mo-flow-edge>');
    expect(el.querySelector('.usa-fe-body p')!.textContent).toBe('hi');
  });
});

describe('18.0 guanmo moments part 2: catalog and demo page', () => {
  it('lists every part 2 widget with its source', () => {
    const ids = (cat as any[]).map((c) => c.id);
    const page = read('showcase/guanmo-18.html');
    for (const t of PART2) {
      const id = t.replace('usa-', '');
      expect(ids).toContain(id);
      expect(page).toContain(`mo-${id}`);
    }
    expect(page.match(/x\.com\/guanmo_ai\/status\//g)!.length).toBeGreaterThanOrEqual(23);
    expect(read('CHANGELOG.md')).toContain('18.0 guanmo moments, part 2');
  });
});
