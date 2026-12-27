import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  pluckBend, stringPath, swingPath, stringSwing, stringFreq, mergedRadius, dropPull, dropsMerge, jellyStretch, jellyTransform,
  jellyLeash, wavePeaks, parsePeaks, clockTime, swell, tickLift, zoomText, planeFlight, bellSwing, bellBadge, groupState,
  pressParent, markPoints,
} from '../src/components/widgets/moments-kit-23';
import { components as cat } from '../showcase/catalog/guanmo-more.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['elastic-string', 'merge-drops', 'jelly-cube', 'scrub-wave', 'zoom-slider', 'paper-plane', 'bell-toggle', 'tristate-check'];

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
const pointer = (type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};
const rect = (el: Element, r: Partial<DOMRect>) =>
  (el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 120, right: 200, bottom: 120, x: 0, y: 0, ...r }) as DOMRect);
const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.23 UI Moments helpers', () => {
  it('pluckBend resists past half its reach; stringPath, swingPath, stringSwing and stringFreq', () => {
    expect(pluckBend(20)).toBe(20);
    expect(pluckBend(30)).toBe(30);
    expect(pluckBend(60)).toBe(48.96);
    expect(pluckBend(-1000)).toBe(-60);
    expect(pluckBend(NaN)).toBe(0);
    expect(stringPath(200, 60, 20)).toBe('M0 60 L100 80 L200 60');
    // the held point is kept away from the pins
    expect(stringPath(200, 60, -10, 0)).toBe('M0 60 L24 50 L200 60');
    expect(swingPath(200, 60, 10)).toBe('M0 60 Q100 80 200 60');
    expect(stringSwing(20, 0)).toBe(20);
    expect(stringSwing(20, -5)).toBe(20);
    expect(stringSwing(20, 380, 0)).toBe(7.36);
    expect(Math.abs(stringSwing(20, 1500))).toBeLessThan(0.5);
    expect(stringFreq(1)).toBe(7);
    expect(stringFreq(4)).toBe(12.12);
    expect(stringFreq(0)).toBe(3.13);
  });

  it('mergedRadius adds areas; dropPull and dropsMerge', () => {
    expect(mergedRadius(3, 4)).toBe(5);
    expect(mergedRadius(26, 14)).toBe(29.53);
    expect(dropPull(100, 26, 14)).toBe(0);
    expect(dropPull(80, 26, 14)).toBe(0);
    expect(dropPull(60, 26, 14)).toBe(0.25);
    expect(dropPull(40, 26, 14)).toBe(1);
    expect(dropsMerge(30, 26, 14)).toBe(true);
    expect(dropsMerge(31, 26, 14)).toBe(false);
    expect(dropsMerge(NaN, 26, 14)).toBe(false);
  });

  it('jellyStretch keeps the volume; jellyTransform and jellyLeash', () => {
    expect(jellyStretch(0, 0)).toEqual({ angle: 0, along: 1, across: 1 });
    expect(jellyStretch(1300, 0)).toEqual({ angle: 0, along: 1.28, across: 0.88 });
    expect(jellyStretch(0, 99999)).toEqual({ angle: 90, along: 1.28, across: 0.88 });
    expect(jellyStretch(-1300, 0).angle).toBe(180);
    const s = jellyStretch(400, 300);
    expect(s.along * s.across * s.across).toBeCloseTo(1, 1);
    expect(jellyTransform(10, 5, { angle: 0, along: 1, across: 1 })).toBe('translate(10px, 5px) rotate(0deg) scale(1, 1) rotate(0deg)');
    expect(jellyTransform(0, 0, { angle: 90, along: 1.2, across: 0.91 }, 0.4)).toBe('translate(0px, 0px) rotate(90deg) scale(1.44, 0.55) rotate(-90deg)');
    expect(jellyLeash(30, 40)).toEqual({ x: 30, y: 40 });
    expect(jellyLeash(140, 0)).toEqual({ x: 92.12, y: 0 });
    expect(jellyLeash(0, -1000).y).toBe(-105);
  });

  it('wavePeaks, parsePeaks, clockTime and swell', () => {
    expect(wavePeaks(5, 1)).toEqual([0.31, 0.53, 0.72, 0.87, 0.33]);
    expect(wavePeaks(5, 1)).toEqual(wavePeaks(5, 1));
    expect(wavePeaks(5, 2)).not.toEqual(wavePeaks(5, 1));
    expect(wavePeaks(0)).toHaveLength(1);
    expect(wavePeaks(1000)).toHaveLength(400);
    for (const h of wavePeaks(64, 9)) {
      expect(h).toBeGreaterThanOrEqual(0.12);
      expect(h).toBeLessThanOrEqual(1);
    }
    expect(parsePeaks('0.2, .5 x 2')).toEqual([0.2, 0.5, 1]);
    expect(parsePeaks('')).toBeNull();
    expect(parsePeaks(null)).toBeNull();
    expect(clockTime(0)).toBe('0:00');
    expect(clockTime(65.9)).toBe('1:05');
    expect(clockTime(3725)).toBe('1:02:05');
    expect(clockTime(-3)).toBe('0:00');
    expect(swell(5, 10, 0.55)).toBe(1);
    expect(swell(4, 10, 0.55)).toBe(0.9);
    expect(swell(0, 10, 0.55)).toBe(0);
    expect(swell(5, 10, null)).toBe(0);
  });

  it('tickLift peaks at the handle; zoomText', () => {
    expect(tickLift(0, 11, 0)).toBe(1);
    expect(tickLift(1, 11, 0)).toBe(0.44);
    expect(tickLift(5, 11, 0.5)).toBe(1);
    expect(tickLift(3, 11, 0.5)).toBe(0.11);
    expect(tickLift(9, 11, 0.5)).toBe(0);
    expect(zoomText(150)).toBe('150%');
    expect(zoomText(1.5, '×')).toBe('1.5×');
    expect(zoomText(33.333)).toBe('33.33%');
  });

  it('planeFlight winds up, then climbs away nose first and fades', () => {
    expect(planeFlight(0)).toEqual({ x: 0, y: 0, angle: 0, scale: 1, opacity: 1 });
    expect(planeFlight(0.075)).toEqual({ x: -6, y: 3, angle: -8, scale: 1, opacity: 1 });
    expect(planeFlight(0.6)).toEqual({ x: 42.73, y: -21.58, angle: -28.95, scale: 0.76, opacity: 1 });
    expect(planeFlight(1)).toEqual({ x: 140, y: -77, angle: -30.07, scale: 0.55, opacity: 0 });
    expect(planeFlight(5)).toEqual(planeFlight(1));
    let x = 0;
    for (let t = 0.2; t <= 1; t += 0.1) {
      const p = planeFlight(t);
      expect(p.x).toBeGreaterThan(x);
      expect(p.y).toBeLessThan(0);
      x = p.x;
    }
  });

  it('bellSwing damps out with the clapper behind; bellBadge, groupState, pressParent and markPoints', () => {
    expect(bellSwing(0)).toEqual({ bell: 0, clapper: 0 });
    // a quarter period in: the bell at its widest, the clapper only now passing the middle
    const q = bellSwing(78.125);
    expect(q.bell).toBe(14.94);
    expect(q.clapper).toBeCloseTo(0, 5);
    expect(Math.abs(bellSwing(5000).bell)).toBeLessThan(0.01);
    expect(bellBadge(0)).toBe('');
    expect(bellBadge(-2)).toBe('');
    expect(bellBadge(3)).toBe('3');
    expect(bellBadge(2.7)).toBe('2');
    expect(bellBadge(100)).toBe('99+');
    expect(groupState([])).toBe('none');
    expect(groupState([true, true])).toBe('all');
    expect(groupState([false, false])).toBe('none');
    expect(groupState([true, false])).toBe('some');
    expect(pressParent([true, false])).toEqual([true, true]);
    expect(pressParent([true, true])).toEqual([false, false]);
    expect(pressParent([])).toEqual([]);
    expect(markPoints(0)).toBe('6,12 12,12 18,12');
    expect(markPoints(1)).toBe('5.5,12.5 10,17 18.5,7.5');
    expect(markPoints(0.5)).toBe('5.75,12.25 11,14.5 18.25,9.75');
    expect(markPoints(9)).toBe('5.4,12.6 9.6,18 18.6,6.6');
  });
});

describe('17.23 UI Moments parts', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.23');
  });

  it('registers eight widgets under 17.23 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.23']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs, crediting 观默', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/guanmo-more.html');
    const doc = read('docs/ui-moments-17-23.md');
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.23');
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
    expect(read('showcase/index.html')).toContain('./guanmo-more.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'guanmo-more');
    expect((COLLECTIONS as any[])[12]).toBe(tab);
    expect(tab.page).toBe('./guanmo-more.html');
    expect(tab.items.length).toBe(8);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/guanmo-more.html');
    expect(read('CHANGELOG.md')).toContain('17.23 UI Moments parts');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-elastic-string');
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

  it('elastic-string is a button that plucks from the keyboard, from script and by a pull', () => {
    const el = mount<any>('<mo-elastic-string label="Harp" max="40"></mo-elastic-string>');
    const plucks = events(el, 'pluck');
    const root = el.querySelector('[role="button"]') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBe('Harp');
    expect(root.tabIndex).toBe(0);
    const line = el.querySelector('.usa-estr-line')!;
    expect(line.getAttribute('d')).toMatch(/^M0 [\d.]+ Q/);
    key(root, 'Enter');
    el.pluck(3);
    expect(plucks).toEqual([{ strength: 0.7 }, { strength: 1 }]);
    rect(root, { width: 200, height: 120 });
    root.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 60 }));
    root.dispatchEvent(pointer('pointermove', { clientX: 100, clientY: 80 }));
    // held, the string is two straight runs to the point held
    expect(line.getAttribute('d')).toMatch(/ L[\d.]+ [\d.]+ L/);
    root.dispatchEvent(pointer('pointerup', { clientX: 100, clientY: 80 }));
    expect(plucks).toHaveLength(3);
    expect(plucks[2].strength).toBe(0.5);
    // reduced motion: straight back to its line
    expect(line.getAttribute('d')).toContain(' Q');
    const off = mount<any>('<mo-elastic-string disabled></mo-elastic-string>');
    const offPlucks = events(off, 'pluck');
    expect(off.querySelector('[role="button"]')!.getAttribute('aria-disabled')).toBe('true');
    expect(off.querySelector('[role="button"]')!.hasAttribute('tabindex')).toBe(false);
    off.pluck();
    expect(offPlucks).toEqual([]);
  });

  it('merge-drops is a toggle button that merges by tap, key, property and drag', () => {
    const el = mount<any>('<mo-merge-drops label="Join"></mo-merge-drops>');
    const changes = events(el, 'change');
    const root = el.querySelector('[role="button"]') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBe('Join');
    expect(root.getAttribute('aria-pressed')).toBe('false');
    const [big, small] = [...el.querySelectorAll('circle')];
    expect(small.getAttribute('r')).toBe('14');
    root.click();
    expect(root.getAttribute('aria-pressed')).toBe('true');
    // merged: the small drop is gone and the big one holds both areas
    expect(small.getAttribute('r')).toBe('0');
    expect(big.getAttribute('r')).toBe('29.5');
    key(root, ' ');
    el.merged = true;
    el.merged = true;
    expect(changes).toEqual([{ merged: true }, { merged: false }, { merged: true }]);
    el.merged = false;
    rect(root, { width: 200, height: 120 });
    root.dispatchEvent(pointer('pointerdown', { clientX: 142, clientY: 60 }));
    root.dispatchEvent(pointer('pointermove', { clientX: 120, clientY: 60 }));
    expect(small.getAttribute('cx')).toBe('120');
    root.dispatchEvent(pointer('pointerup', { clientX: 120, clientY: 60 }));
    // let go too far away: it goes back
    expect(el.merged).toBe(false);
    expect(small.getAttribute('cx')).toBe('142');
    root.dispatchEvent(pointer('pointerdown', { clientX: 142, clientY: 60 }));
    root.dispatchEvent(pointer('pointermove', { clientX: 90, clientY: 60 }));
    root.dispatchEvent(pointer('pointerup', { clientX: 90, clientY: 60 }));
    expect(el.merged).toBe(true);
    expect(changes.at(-1)).toEqual({ merged: true });
    const pre = mount<any>('<mo-merge-drops merged></mo-merge-drops>');
    expect(pre.querySelector('[role="button"]')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('jelly-cube squashes on a tap and wobbles home from a drag', () => {
    const el = mount<any>('<mo-jelly-cube label="Wobble" room="50"></mo-jelly-cube>');
    const pokes = events(el, 'poke');
    const cube = el.querySelector('[role="button"]') as HTMLElement;
    expect(cube.getAttribute('aria-label')).toBe('Wobble');
    expect(cube.tabIndex).toBe(0);
    expect(cube.style.transform).toContain('translate(0px, 0px)');
    cube.click();
    key(cube, 'Enter');
    el.poke();
    expect(pokes).toEqual([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }]);
    cube.dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
    cube.dispatchEvent(pointer('pointermove', { clientX: 30, clientY: 40 }));
    expect(cube.style.transform).toContain('translate(30px, 40px)');
    cube.dispatchEvent(pointer('pointermove', { clientX: 300, clientY: 0 }));
    // past its room it is held back on the leash
    const dx = Number(/translate\(([\d.]+)px/.exec(cube.style.transform)![1]);
    expect(dx).toBeGreaterThan(50);
    expect(dx).toBeLessThan(76);
    cube.dispatchEvent(pointer('pointerup', { clientX: 300, clientY: 0 }));
    expect(pokes.at(-1)).toEqual({ x: Math.round(dx), y: 0 });
    expect(cube.style.transform).toContain('translate(0px, 0px)');
    // the click that ends a drag is not a second poke
    cube.click();
    expect(pokes).toHaveLength(4);
    key(cube, 'ArrowRight');
    expect(pokes.at(-1)).toEqual({ x: 30, y: 0 });
  });

  it('scrub-wave is a play button and a seek slider, with or without media', () => {
    const el = mount<any>('<mo-scrub-wave duration="90" value="30" bars="12" label="Note" play-label="Play" pause-label="Pause"></mo-scrub-wave>');
    const seeks = events(el, 'seek');
    const plays = events(el, 'play');
    const wave = el.querySelector('[role="slider"]') as HTMLElement;
    const btn = el.querySelector('button') as HTMLButtonElement;
    expect(wave.getAttribute('aria-label')).toBe('Note');
    expect(wave.getAttribute('aria-valuemax')).toBe('90');
    expect(wave.getAttribute('aria-valuenow')).toBe('30');
    expect(wave.getAttribute('aria-valuetext')).toBe('0:30 of 1:30');
    expect(el.querySelector('.usa-scw-time')!.textContent).toBe('0:30 / 1:30');
    const bars = [...el.querySelectorAll('.usa-scw-bar')];
    expect(bars).toHaveLength(12);
    expect(bars.filter((b) => b.hasAttribute('data-on'))).toHaveLength(4);
    key(wave, 'ArrowRight');
    key(wave, 'End');
    key(wave, 'Home');
    key(wave, 'PageUp');
    expect(seeks).toEqual([{ time: 31 }, { time: 90 }, { time: 0 }, { time: 9 }]);
    el.value = 45;
    expect(wave.getAttribute('aria-valuenow')).toBe('45');
    expect(seeks).toHaveLength(4);
    el.setAttribute('value', '60');
    expect(el.querySelector('[role="slider"]')).toBe(wave);
    expect(el.value).toBe(60);
    rect(wave, { width: 120, height: 36 });
    wave.dispatchEvent(pointer('pointerdown', { clientX: 30, clientY: 10 }));
    wave.dispatchEvent(pointer('pointerup', { clientX: 30, clientY: 10 }));
    expect(seeks.at(-1)).toEqual({ time: 22.5 });
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('Play');
    btn.click();
    expect(el.playing).toBe(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Pause');
    el.pause();
    expect(plays).toEqual([{ playing: true }, { playing: false }]);
    const media = document.createElement('audio');
    media.id = 'clip';
    document.body.append(media);
    let at = 0;
    Object.defineProperty(media, 'currentTime', { configurable: true, get: () => at, set: (v: number) => (at = v) });
    const play = vi.spyOn(media, 'play').mockImplementation(() => Promise.resolve());
    const linked = mount<any>('<mo-scrub-wave for="clip" duration="20" peaks="0.2, 0.8, 0.5"></mo-scrub-wave>');
    expect(linked.querySelectorAll('.usa-scw-bar')).toHaveLength(3);
    linked.play();
    expect(play).toHaveBeenCalledTimes(1);
    linked.value = 5;
    expect(media.currentTime).toBe(5);
  });

  it('zoom-slider is a slider that snaps to steps and stands its ticks up by the handle', () => {
    const el = mount<any>('<mo-zoom-slider min="50" max="150" step="10" value="104" ticks="11" label="Zoom"></mo-zoom-slider>');
    const changes = events(el, 'change');
    const inputs = events(el, 'input');
    const track = el.querySelector('[role="slider"]') as HTMLElement;
    expect(track.getAttribute('aria-label')).toBe('Zoom');
    expect(track.getAttribute('aria-valuemin')).toBe('50');
    expect(track.getAttribute('aria-valuemax')).toBe('150');
    expect(track.getAttribute('aria-valuenow')).toBe('100');
    expect(track.getAttribute('aria-valuetext')).toBe('100%');
    expect(el.querySelector('.usa-zoom-bubble')!.textContent).toBe('100%');
    const ticks = [...el.querySelectorAll('.usa-zoom-tick')] as HTMLElement[];
    expect(ticks).toHaveLength(11);
    // reduced motion: the ticks stay down
    expect(ticks.every((t) => t.style.getPropertyValue('--lift') === '0')).toBe(true);
    key(track, 'ArrowRight');
    key(track, 'PageDown');
    key(track, 'End');
    key(track, 'End');
    key(track, 'Home');
    const [less, more] = el.querySelectorAll('.usa-zoom-step') as unknown as HTMLButtonElement[];
    more.click();
    less.click();
    el.value = 77;
    expect(changes.map((c) => c.value)).toEqual([110, 100, 150, 50, 60, 50, 80]);
    expect(el.value).toBe(80);
    el.setAttribute('value', '120');
    expect(el.querySelector('[role="slider"]')).toBe(track);
    expect(track.getAttribute('aria-valuenow')).toBe('120');
    rect(track, { width: 200, height: 34 });
    track.dispatchEvent(pointer('pointerdown', { clientX: 50 }));
    track.dispatchEvent(pointer('pointermove', { clientX: 151 }));
    expect(inputs).toEqual([{ value: 130 }]);
    track.dispatchEvent(pointer('pointerup', { clientX: 151 }));
    expect(el.value).toBe(130);
    expect(changes.at(-1)).toEqual({ value: 130 });
    const off = mount<any>('<mo-zoom-slider unit="×" min="0.5" max="4" step="0.25" value="1.5" disabled></mo-zoom-slider>');
    expect(off.querySelector('[role="slider"]')!.getAttribute('aria-valuetext')).toBe('1.5×');
    expect(off.querySelector('[role="slider"]')!.hasAttribute('tabindex')).toBe(false);
  });

  it('paper-plane sends, shows it sent and gets ready again; manual waits for done()', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-paper-plane label="Send" sent-label="Sent" reset="1000"></mo-paper-plane>');
    const sends = events(el, 'send');
    const sent = events(el, 'sent');
    const btn = el.querySelector('button') as HTMLButtonElement;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(btn.textContent).toBe('Send');
    expect(btn.getAttribute('aria-disabled')).toBe('false');
    btn.click();
    expect(sends).toHaveLength(1);
    // reduced motion: no flight, sent at once
    expect(el.state).toBe('sent');
    expect(sent).toHaveLength(1);
    expect(live.textContent).toBe('Sent');
    expect(btn.querySelector('.usa-plane-text')!.textContent).toBe('Sent');
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    btn.click();
    expect(sends).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(el.state).toBe('idle');
    expect(btn.getAttribute('aria-label')).toBe('Send');
    const m = mount<any>('<mo-paper-plane manual sending-label="Sending" reset="0"></mo-paper-plane>');
    const mSent = events(m, 'sent');
    m.send();
    expect(m.state).toBe('sending');
    expect(m.querySelector('[aria-live="polite"]')!.textContent).toBe('Sending');
    vi.advanceTimersByTime(5000);
    expect(mSent).toEqual([]);
    m.done();
    expect(m.state).toBe('sent');
    expect(mSent).toHaveLength(1);
    vi.advanceTimersByTime(60000);
    expect(m.state).toBe('sent');
    m.reset();
    expect(m.state).toBe('idle');
    const off = mount<any>('<mo-paper-plane disabled></mo-paper-plane>');
    off.send();
    expect(off.state).toBe('idle');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('bell-toggle is a toggle button whose count is part of its name', () => {
    const el = mount<any>('<mo-bell-toggle count="3" label="Alerts"></mo-bell-toggle>');
    const changes = events(el, 'change');
    const btn = el.querySelector('button') as HTMLButtonElement;
    const badge = el.querySelector('.usa-bell-badge')!;
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.getAttribute('aria-label')).toBe('Alerts, 3');
    expect(badge.textContent).toBe('3');
    btn.click();
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.style.getPropertyValue('--off')).toBe('1');
    el.pressed = true;
    el.pressed = true;
    el.setAttribute('pressed', 'false');
    expect(el.querySelector('button')).toBe(btn);
    expect(changes).toEqual([{ pressed: false }, { pressed: true }, { pressed: false }]);
    el.count = 120;
    expect(badge.textContent).toBe('99+');
    el.setAttribute('count', '0');
    expect(badge.textContent).toBe('');
    expect(btn.getAttribute('aria-label')).toBe('Alerts');
    expect(btn.hasAttribute('data-count')).toBe(false);
    el.ring();
    const quiet = mount<any>('<mo-bell-toggle pressed="false"></mo-bell-toggle>');
    expect(quiet.querySelector('button')!.getAttribute('aria-pressed')).toBe('false');
    expect(quiet.querySelector('button')!.getAttribute('aria-label')).toBe('Notifications');
  });

  it('tristate-check is a select-all checkbox that reports mixed and ticks the whole list', () => {
    const el = mount<any>('<mo-tristate-check label="All fruit" items="Apples|Pears|Plums" checked="1|Plums"></mo-tristate-check>');
    const changes = events(el, 'change');
    const boxes = [...el.querySelectorAll('[role="checkbox"]')] as HTMLButtonElement[];
    expect(boxes).toHaveLength(4);
    const [all, ...items] = boxes;
    expect(all.textContent).toBe('All fruit');
    expect(all.getAttribute('aria-checked')).toBe('mixed');
    expect(all.getAttribute('aria-controls')).toBe(el.querySelector('ul')!.id);
    expect(el.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('All fruit');
    expect(items.map((b) => b.getAttribute('aria-checked'))).toEqual(['true', 'false', 'true']);
    expect(el.checked).toEqual(['Apples', 'Plums']);
    expect(el.state).toBe('some');
    // mixed: the parent's mark is the flat bar
    expect(all.querySelector('polyline')!.getAttribute('points')).toBe('6,12 12,12 18,12');
    items[1].click();
    expect(all.getAttribute('aria-checked')).toBe('true');
    expect(all.querySelector('polyline')!.getAttribute('points')).toBe('5.5,12.5 10,17 18.5,7.5');
    all.click();
    expect(items.map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false']);
    expect(all.getAttribute('aria-checked')).toBe('false');
    all.click();
    el.checked = ['Pears'];
    expect(changes).toEqual([
      { checked: ['Apples', 'Pears', 'Plums'], state: 'all' },
      { checked: [], state: 'none' },
      { checked: ['Apples', 'Pears', 'Plums'], state: 'all' },
      { checked: ['Pears'], state: 'some' },
    ]);
    const commas = mount<any>('<mo-tristate-check items="A, B"></mo-tristate-check>');
    expect([...commas.querySelectorAll('.usa-tri-item')].map((li) => li.textContent)).toEqual(['A', 'B']);
    expect(commas.querySelector('.usa-tri-parent')!.getAttribute('aria-checked')).toBe('false');
  });
});
