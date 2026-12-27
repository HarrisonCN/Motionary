import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  folderFan, folderTone, FOLDER_PHOTOS, clock, parseClock, parseQueue, sandRings, parseSeries, seriesAt, seriesPath, iceWord,
  hourLabel, frostBranch, parseRail, parseProjects, railKey, fluteShift, fluteShade, ORB_STAGES, orbStage, orbPoint, fibSphere,
  stageAfter,
} from '../src/components/widgets/scenes-kit-18';
import { components as cat } from '../showcase/catalog/six-scenes.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { GALLERY } from '../showcase/components-catalog.js';
import { replicaGroups, isReplica } from '../showcase/library-data.js';
import { installComponentMocks, mount } from './components-setup';

// 18.7 "Six scenes": six widgets rebuilt from a clip by Dario (@dariosolenne), and the library home page section that
// shows every rebuilt piece in one place.

const TAGS = ['glass-folder', 'sand-player', 'frost-card', 'studio-rail', 'fluted-glass', 'particle-orb'];
const read = (f: string) => readFileSync(f, 'utf8');
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const q = <T extends Element = HTMLElement>(el: Element, sel: string) => el.querySelector(sel) as T;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('18.7 six scenes maths', () => {
  it('folder papers stack when closed and fan out, symmetric, when open', () => {
    const shut = folderFan(3, 0);
    const open = folderFan(3, 1);
    expect(shut).toHaveLength(3);
    expect(open[0].x).toBe(-open[2].x);
    expect(open[0].r).toBeLessThan(0);
    expect(open[2].r).toBeGreaterThan(0);
    expect(open[1].y).toBeLessThan(shut[1].y);
    expect(Math.abs(open[0].x)).toBeGreaterThan(Math.abs(shut[0].x));
    expect(folderFan(9, 1)).toHaveLength(5);
    expect(folderFan(0, 1)).toEqual([]);
    expect(folderTone('dark')).toBe('dark');
    expect(folderTone('neon')).toBe('light');
    expect(FOLDER_PHOTOS.frost.length).toBeGreaterThan(0);
  });

  it('clocks, queues and the rings round a stone', () => {
    expect(clock(48)).toBe('0:48');
    expect(clock(222.9)).toBe('3:42');
    expect(clock(NaN)).toBe('0:00');
    expect(parseClock('4:10')).toBe(250);
    expect(parseClock('4:75')).toBe(0);
    expect(parseQueue('A|3:42; |1:00;B|x')).toEqual([{ title: 'A', length: 222 }, { title: 'B', length: 0 }]);
    const rings = sandRings(20, 4, 10);
    expect(rings.map((r) => r.r)).toEqual([30, 40, 50, 60]);
    expect(rings.every((r) => r.lift === 0)).toBe(true);
    const swell = sandRings(20, 4, 10, 0.5);
    expect(swell[2].lift).toBe(1);
    expect(swell[0].lift).toBe(0);
  });

  it('frost: series, chart path, ice words, hours and branches', () => {
    expect(parseSeries('−3, -5 ,x,2')).toEqual([-3, -5, 2]);
    expect(seriesAt([0, 10], 0.5)).toBe(5);
    expect(seriesAt([4], 0.9)).toBe(4);
    expect(seriesAt([], 0.5)).toBe(0);
    const d = seriesPath([0, 5, 10], 100, 50, 0, 10);
    expect(d.startsWith('M0 50')).toBe(true);
    expect(d.endsWith('100 0')).toBe(true);
    expect(seriesPath([0, 5], 100, 50, 0, 10, true)).toMatch(/Z$/);
    expect(iceWord(-3)).toBe('ice');
    expect(iceWord(0.5)).toBe('risk');
    expect(iceWord(4)).toBe('clear');
    expect(hourLabel(6, 3.5)).toBe('9:30');
    expect(hourLabel(23, 2)).toBe('1:00');
    const a = frostBranch(7, 0, 0, 0, 60, 2);
    expect(a.length).toBeGreaterThan(5);
    expect(frostBranch(7, 0, 0, 0, 60, 2)).toEqual(a);
  });

  it('rail items, projects and roving keys', () => {
    expect(parseRail('overview:Overview|invoices:Invoices:2|x')).toEqual([
      { id: 'overview', label: 'Overview', badge: 0 },
      { id: 'invoices', label: 'Invoices', badge: 2 },
      { id: 'x', label: 'x', badge: 0 },
    ]);
    const p = parseProjects('Oslo:34:amber|Vela:9:nope');
    expect(p[0]).toEqual({ name: 'Oslo', count: 34, color: '#f0a640' });
    expect(p[1].color).toBe('#9aa0aa');
    expect(railKey('ArrowDown', 2, 3)).toBe(0);
    expect(railKey('ArrowUp', 0, 3)).toBe(2);
    expect(railKey('End', 0, 3)).toBe(2);
    expect(railKey('a', 0, 3)).toBe(-1);
  });

  it('flutes pull the edges toward the middle and lean with the pointer', () => {
    expect(fluteShift(0.5, 20, 1)).toBe(0);
    expect(fluteShift(0, 20, 1)).toBeGreaterThan(0);
    expect(fluteShift(1, 20, 1)).toBeLessThan(0);
    expect(fluteShift(0.5, 20, 1, 1)).toBeGreaterThan(fluteShift(0.5, 20, 1, 0));
    expect(fluteShift(0, 20, 0)).toBe(0);
    expect(fluteShade(0.22)).toBeGreaterThan(0);
    expect(fluteShade(0.96)).toBeLessThan(0);
  });

  it('orb shapes stay in the unit box and stages loop', () => {
    expect(ORB_STAGES).toHaveLength(6);
    expect(orbStage('WEIGHING')).toBe('weighing');
    expect(orbStage('nope')).toBe('reading');
    for (const s of ORB_STAGES) for (let i = 0; i < 60; i += 7) for (const v of orbPoint(s, i, 60)) expect(Math.abs(v)).toBeLessThanOrEqual(1.3);
    const [x, y, z] = fibSphere(3, 10);
    expect(Math.hypot(x, y, z)).toBeCloseTo(1, 1);
    expect(stageAfter(0)).toBe(0);
    expect(stageAfter(3200 * 7)).toBe(1);
  });
});

describe('18.7 six scenes widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.7');
  });

  it('registers six widgets under 18.7 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.7']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name), name).toBeTruthy();
      expect(customElements.get('usa-' + name), name).toBeTruthy();
    }
  });

  it('glass folder: opens and closes, adds, and a locked one refuses', () => {
    const f = mount<any>('<mo-glass-folder label="Notes" count="4"></mo-glass-folder>');
    const pocket = q(f, '.usa-gf-pocket');
    expect(pocket.getAttribute('aria-expanded')).toBe('false');
    expect(pocket.getAttribute('aria-label')).toBe('Notes, 4 items');
    expect(f.querySelectorAll('.usa-gf-paper')).toHaveLength(3);
    const toggles = events(f, 'toggle');
    click(pocket);
    expect(pocket.getAttribute('aria-expanded')).toBe('true');
    expect(f.open).toBe(true);
    expect(toggles).toEqual([{ open: true }]);
    const acts = events(f, 'action');
    click(q(f, '.usa-gf-act'));
    expect(acts).toEqual([{ action: 'add' }]);
    const l = mount<any>('<mo-glass-folder label="Proofs" locked></mo-glass-folder>');
    const locked = events(l, 'locked');
    click(q(l, '.usa-gf-pocket'));
    expect(locked).toHaveLength(1);
    expect(l.open).toBe(false);
    expect(q(l, '.usa-gf-act').getAttribute('aria-label')).toBe('Unlock Proofs');
  });

  it('sand player: play, seek, volume and the queue', () => {
    const p = mount<any>('<mo-sand-player duration="200" queue="One|3:00;Two|4:10"></mo-sand-player>');
    expect(q(p, '.usa-sdp-big').textContent).toBe('0:00');
    expect(p.querySelectorAll('.usa-sdp-queue li')).toHaveLength(2);
    const plays = events(p, 'play');
    click(q(p, '.usa-sdp-play'));
    expect(plays).toHaveLength(1);
    expect(p.playing).toBe(true);
    expect(q(p, '.usa-sdp-play').getAttribute('aria-label')).toBe('Pause');
    const seeks = events(p, 'seek');
    const scrub = q<HTMLInputElement>(p, '.usa-sdp-scrub');
    scrub.value = '90';
    scrub.dispatchEvent(new Event('input', { bubbles: true }));
    expect(seeks.at(-1)).toEqual({ time: 90 });
    expect(q(p, '.usa-sdp-big').textContent).toBe('1:30');
    const vols = events(p, 'volume');
    const vol = q<HTMLInputElement>(p, '.usa-sdp-vol input');
    vol.value = '30';
    vol.dispatchEvent(new Event('input', { bubbles: true }));
    expect(vols.at(-1)).toEqual({ volume: 30 });
    expect(q(p, '.usa-sdp-vol span').textContent).toBe('Volume 30%');
  });

  it('frost card: the chart is a slider that reads each hour', () => {
    const c = mount('<mo-frost-card temp="-4" series="-5,-2,0,3" start="6"></mo-frost-card>');
    expect(q(c, '.usa-fc-temp').textContent).toBe('-4°');
    const s = q(c, '.usa-fc-scrub');
    expect(s.getAttribute('role')).toBe('slider');
    expect(s.getAttribute('aria-valuemax')).toBe('3');
    expect(q(c, '.usa-fc-when').textContent).toBe('6:00');
    const got = events(c, 'scrub');
    key(s, 'ArrowRight');
    expect(got.at(-1)).toEqual({ index: 1, hour: '7:00', temp: -2, ice: 'ice' });
    key(s, 'End');
    expect(got.at(-1)).toEqual({ index: 3, hour: '9:00', temp: 3, ice: 'clear' });
    expect(s.getAttribute('aria-valuetext')).toContain('clear');
  });

  it('studio rail: selects with clicks and arrow keys, and folds', () => {
    const r = mount<any>('<mo-studio-rail items="a:Alpha|b:Beta|c:Gamma:3" value="a"></mo-studio-rail>');
    const items = [...r.querySelectorAll('.usa-sr-item')] as HTMLButtonElement[];
    expect(items).toHaveLength(3);
    expect(items[0].getAttribute('aria-current')).toBe('page');
    expect(items[2].getAttribute('aria-label')).toBe('Gamma, 3 new');
    const sel = events(r, 'select');
    click(items[1]);
    expect(r.value).toBe('b');
    expect(sel).toEqual([{ id: 'b' }]);
    items[1].focus();
    key(items[1], 'ArrowDown');
    expect(r.value).toBe('c');
    expect(items[0].tabIndex).toBe(-1);
    const folds = events(r, 'collapse');
    click(q(r, '.usa-sr-fold'));
    expect(folds).toEqual([{ collapsed: true }]);
    expect(q(r, '.usa-srl').hasAttribute('data-collapsed')).toBe(true);
    // the root is not the library's screen-reader-only class (it used to be, so the whole rail was clipped to 1px)
    expect(r.querySelector('.usa-sr')).toBeNull();
  });

  it('fluted glass and particle orb render their parts', () => {
    const g = mount('<mo-fluted-glass caption="Through glass"></mo-fluted-glass>');
    expect(q(g, 'canvas').getAttribute('role')).toBe('img');
    expect(q(g, 'figcaption').textContent).toBe('Through glass');
    const o = mount<any>('<mo-particle-orb stage="weighing"></mo-particle-orb>');
    expect(o.stage).toBe('weighing');
    expect(q(o, '.usa-po-word').textContent).toBe('Weighing…');
    expect(o.querySelectorAll('.usa-po-chip')).toHaveLength(6);
    const got = events(o, 'stage');
    click(o.querySelectorAll('.usa-po-dot')[4]);
    expect(got.at(-1)).toEqual({ stage: 'writing', index: 4 });
    expect(q(o, '.usa-po-dot[data-on]').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('18.7 six scenes in the catalog, the docs and the library home page', () => {
  it('lists every part, credits the post and is in the Store', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const doc = read('docs/six-scenes-18-7.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.7');
      expect(c.entry).toBe('widgets');
      expect(c.inspiration[0].handle).toBe('dariosolenne');
      expect(store.has(c.id), c.id).toBe(true);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.7')");
    expect(read('CHANGELOG.md')).toContain('Six scenes');
  });

  it('the home page groups every rebuilt piece once, newest source first', () => {
    const reps = (GALLERY as any[]).filter(isReplica);
    const groups = replicaGroups();
    const listed = groups.flatMap((g: any) => g.items.map((i: any) => i.id));
    expect(listed.length).toBe(reps.length);
    expect(new Set(listed).size).toBe(listed.length);
    expect(groups[0].key).toBe('dariosolenne');
    expect(groups[0].url).toBe('https://x.com/dariosolenne/status/2134290350441173488');
    for (const g of groups as any[]) expect(g.items.length).toBeGreaterThanOrEqual(g.key === 'x' ? 1 : 3);
    const keys = groups.map((g: any) => g.key);
    for (const k of ['guanmo_ai', 'liquidglass.onemorethink.dev', 'yuidot.net']) expect(keys).toContain(k);
    const page = read('showcase/library.html');
    expect(page).toContain('id="replicas"');
    expect(page.indexOf('id="replicas"')).toBeLessThan(page.indexOf('class="lib-shell"'));
    expect(read('showcase/library.js')).toContain('renderReplicas');
  });
});

describe('18.7.1 home page polish', () => {
  it('size-container widgets fill a centring parent instead of shrinking to nothing', () => {
    expect(read('src/components/widgets/scenes-18.css')).toMatch(/:is\(usa-sand-player, mo-sand-player\) \{width:100%\}/);
    expect(read('src/components/widgets/inspired-kit-21.css')).toMatch(/:is\(usa-ascii-print, mo-ascii-print\) \{width:100%\}/);
  });

  it('library cards keep their preview inside the column', () => {
    expect(read('showcase/library.css')).toMatch(/\.lib-card > button \{ display: grid; grid-template-columns: minmax\(0, 1fr\);/);
  });

  it('a live preview retries a failed load twice before giving up', () => {
    const thumb = read('showcase/thumb.js');
    expect(thumb).toMatch(/const attempt = Math\.min\(Number\(q\.get\('try'\)\) \|\| 0, 2\);/);
    expect(thumb).toMatch(/if \(attempt < 2\) \{[\s\S]*searchParams\.set\('try', String\(attempt \+ 1\)\)[\s\S]*location\.replace/);
    expect(thumb.indexOf('location.replace')).toBeLessThan(thumb.indexOf('Preview unavailable offline'));
  });
});

describe('18.7.1 home page speed', () => {
  const thumb = read('showcase/thumb.js');
  const lib = read('showcase/library.js');

  it('a live card loads only its own entries when it can, and the whole library otherwise', () => {
    expect(thumb).toMatch(/async function loadOwn\(item\) \{\n[^\n]*\n  if \(item\.requires\?\.length\) await loadOwnRuntime\(item\);/);
    expect(thumb).toMatch(/const helpers = wired \? WIRE_HELPERS\[item\.id\] : \{\};\s*if \(!helpers\) return null;/); // wired cards: known helpers only
    expect(thumb).toContain("LIGHT_ENTRIES[name] || `widgets/${name}.js`");
    expect(thumb).toMatch(/if \(undefinedTags\(\)\.length\) lib = null;/);
    expect(thumb).toMatch(/dataset\.load = lib \? 'own' : 'full'/);
    expect(lib).toContain("&load=full");
  });

  it('a card off screen holds its frames and animations, and picks up again when it is back', () => {
    expect(thumb).toMatch(/window\.requestAnimationFrame = \(cb\) =>/);
    expect(thumb).toMatch(/window\.cancelAnimationFrame = \(key\) =>/);
    expect(thumb).toContain("e.data?.type !== 'motionary:thumb-visible'");
    expect(thumb.indexOf('const frames = (() =>')).toBeLessThan(thumb.indexOf('async function loadLibrary'));
    expect(lib).toMatch(/postMessage\(\{ type: 'motionary:thumb-visible', visible: visible\.has\(stage\) \}, location\.origin\)/);
  });

  it('reduced motion: a card settles and then holds still', () => {
    expect(thumb).toMatch(/prefers-reduced-motion: reduce\)'\)\.matches\) setTimeout\(\(\) => \{ still = true; frames\.pause\(\); \}/);
  });

  it('every rebuilt piece can take the light path: its demo names only components that ship as their own entry', async () => {
    const { WIRES } = await import('../showcase/catalog/index.js');
    const tagsOf = (html: string) => [...new Set([...String(html).matchAll(/<((?:mo|usa)-[a-z0-9-]+)/g)].map((m) => m[1].replace(/^(?:mo|usa)-/, '')))];
    const exports = JSON.parse(read('package.json')).exports;
    for (const g of replicaGroups()) for (const it of g.items as any[]) {
      expect(WIRES[it.id], it.id).toBeUndefined();
      expect(it.requires?.length ?? 0, it.id).toBe(0);
      for (const t of tagsOf(it.demo)) expect(exports[`./widgets/${t}`], `${it.id} → widgets/${t}`).toBeTruthy();
    }
  });
});

