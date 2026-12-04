import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ACTIONS_FX, ACTIONS_GROUPS, ACTIONS_TECH, registerActionsPack,
  clampNum, pressPoint, tiltFor, recoilVector, shuffleOrder, rubberBand, springBack, holdProgress, starPoints,
} from '../src/components/fx2/actions';
import { EFFECT_PACKS } from '../src/components/fx2';
import { ALL_PLUGINS } from '../src/components/plugins';
import { bindEffect } from '../src/components/fx/registry';
import { anims, installComponentMocks } from './components-setup';

const read = (f: string) => readFileSync(f, 'utf8');
const NAMES = [
  'copy-stack', 'paste-drop', 'cut-snip', 'send-off', 'archive-box', 'trash-drop', 'undo-rewind', 'refresh-spin', 'download-dip',
  'bookmark-fold', 'star-fill', 'toggle-knob', 'lock-shut', 'mute-wave', 'expand-corners',
  'sort-shuffle', 'filter-funnel', 'add-item', 'remove-strike', 'share-fan',
  'bell-ring', 'search-sweep', 'timer-wedge', 'buzz', 'blink',
  'ticket-tear', 'stamp-press', 'edge-tilt', 'recoil', 'coin-toss', 'nod', 'drawer-pull', 'pick-up', 'grid-snap', 'link-chain', 'wave-hand', 'zip-close',
  'hold-fill', 'swipe-dismiss', 'pull-stretch',
];
const PERSISTENT = ['hold-fill', 'swipe-dismiss', 'pull-stretch'];
const ONE_SHOT = NAMES.filter((n) => !PERSISTENT.includes(n));

const fakeClocks = () =>
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
const box = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
const pointer = (type: string, init: Record<string, unknown> = {}, kind = 'mouse') => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: kind });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  return e;
};
const key = (type: string, k: string) => new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true });
/** A button rich enough for any action: an icon, a knob, block children and a drawer. */
const mount = () => {
  const el = document.createElement('div');
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute('style', 'color: red;');
  el.innerHTML = '<svg id="ico" viewBox="0 0 24 24"><path d="M2 2h20"/></svg><i data-knob=""></i><div>a</div><div>b</div><div data-drawer="">c</div>';
  el.getBoundingClientRect = () => box(10, 20, 200, 60);
  document.body.append(el);
  return el;
};
const clean = (el: Element) => el.outerHTML.replace(/ style=""/g, '');
const settle = async () => {
  for (let i = 0; i < 8; i++) {
    anims.filter((a) => a.playState === 'running').forEach((a) => a.finish());
    await vi.advanceTimersByTimeAsync(50);
  }
};

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.30 press actions: helpers', () => {
  it('clamps numbers and finds the press point, falling back to the centre for keyboard clicks', () => {
    expect(clampNum('12', 0, 10, 5)).toBe(10);
    expect(clampNum('x', 0, 10, 5)).toBe(5);
    expect(clampNum(-3, 0, 10, 5)).toBe(0);
    const b = { left: 100, top: 50, width: 200, height: 40 };
    expect(pressPoint({ clientX: 150, clientY: 60, detail: 1 }, b)).toEqual({ x: 50, y: 10, fromPointer: true });
    expect(pressPoint({ clientX: 150, clientY: 60, detail: 0 }, b)).toEqual({ x: 100, y: 20, fromPointer: false });
    expect(pressPoint({ clientX: 9, clientY: 60, detail: 1 }, b).fromPointer).toBe(false);
    expect(pressPoint(undefined, b)).toEqual({ x: 100, y: 20, fromPointer: false });
  });

  it('tilts toward the pressed side and recoils away from it', () => {
    expect(tiltFor(100, 50, 100, 100)).toEqual({ rx: 0, ry: 12 });
    expect(tiltFor(50, 0, 100, 100, 10)).toEqual({ rx: 10, ry: 0 });
    expect(tiltFor(50, 50, 100, 100)).toEqual({ rx: 0, ry: 0 });
    expect(recoilVector(0, 50, 100, 100)).toEqual({ x: 1, y: 0 });
    expect(recoilVector(50, 50, 100, 100)).toEqual({ x: 0, y: 0 });
    const v = recoilVector(0, 0, 100, 100);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1, 2);
  });

  it('shuffles, stretches, springs back, fills and draws a star', () => {
    expect(shuffleOrder(4)).toEqual([3, 2, 1, 0]);
    expect(shuffleOrder(0)).toEqual([]);
    expect(rubberBand(5, 10, 40)).toBe(5);
    expect(rubberBand(1000, 10, 40)).toBeLessThan(40);
    expect(rubberBand(-1000, 10, 40)).toBeGreaterThan(-40);
    expect(rubberBand(30, 10, 40)).toBeLessThan(30);
    expect(springBack(20, 0)).toBe(20);
    expect(Math.abs(springBack(20, 0.3))).toBeLessThan(20);
    expect(springBack(20, 3)).toBe(0);
    expect(holdProgress(0, 450, 900, true)).toBeCloseTo(0.5);
    expect(holdProgress(0.5, 150, 900, false)).toBeCloseTo(0);
    expect(holdProgress(0.9, 900, 900, true)).toBe(1);
    const pts = starPoints().split(' ');
    expect(pts).toHaveLength(10);
    expect(pts[0]).toBe('12.00,1.00');
  });
});

describe('17.30 press actions: registry', () => {
  it('forty distinct effects in seven groups, none reusing an existing name, all CSS', () => {
    expect(ACTIONS_FX.map((d) => d.name)).toEqual(NAMES);
    expect(new Set(NAMES).size).toBe(40);
    expect([...Object.values(ACTIONS_GROUPS).flat()].sort()).toEqual([...NAMES].sort());
    expect(Object.fromEntries(Object.entries(ACTIONS_GROUPS).map(([k, v]) => [k, v.length]))).toEqual({
      clipboard: 3, 'send & store': 6, 'mark & toggle': 7, lists: 5, status: 6, physical: 10, 'direct manipulation': 3,
    });
    const others = Object.entries(EFFECT_PACKS).filter(([k]) => k !== 'actions').flatMap(([, v]) => v.map((d) => d.name));
    for (const n of NAMES) expect(others, n).not.toContain(n);
    expect(EFFECT_PACKS.actions).toBe(ACTIONS_FX);
    expect(Object.keys(ACTIONS_TECH)).toEqual(NAMES);
    expect(new Set(Object.values(ACTIONS_TECH))).toEqual(new Set(['css']));
    for (const d of ACTIONS_FX) {
      expect(d.description.length, d.name).toBeGreaterThan(50);
      expect(d.reduced, d.name).toBe('run');
    }
    expect(ALL_PLUGINS.map((p) => p.name)).toContain('actions');
  });
});

describe('17.30 press actions: behaviour', () => {
  beforeEach(() => {
    installComponentMocks();
    fakeClocks();
    registerActionsPack();
    registerActionsPack();
  });

  it('every one-shot effect plays on a pointer click and on a keyboard click, then leaves the element exactly as it was', async () => {
    for (const name of ONE_SHOT) {
      for (const detail of [1, 0]) {
        anims.length = 0;
        const el = mount();
        const html = clean(el);
        const off = bindEffect(el, name);
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail, clientX: 60, clientY: 40 }));
        await vi.advanceTimersByTimeAsync(40);
        expect(anims.length, `${name} ${detail}`).toBeGreaterThan(0);
        for (const n of el.querySelectorAll('[data-usa-fx-layer]')) expect(n.getAttribute('aria-hidden'), name).toBe('true');
        for (const g of el.querySelectorAll('[data-usa-fx-layer="ghost"]')) {
          expect(g.hasAttribute('inert'), name).toBe(true);
          expect(g.querySelector('[id]'), name).toBeNull();
        }
        await settle();
        expect(el.querySelector('[data-usa-fx-layer]'), name).toBeNull();
        expect(clean(el), name).toBe(html);
        off();
        el.remove();
      }
    }
  });

  it('cleaning up mid-way cancels the animations and restores everything', async () => {
    for (const name of ['copy-stack', 'cut-snip', 'ticket-tear', 'pick-up', 'sort-shuffle']) {
      anims.length = 0;
      const el = mount();
      const html = clean(el);
      const off = bindEffect(el, name);
      el.click();
      await vi.advanceTimersByTimeAsync(20);
      off();
      expect(anims.every((a) => a.cancelled || a.playState === 'finished'), name).toBe(true);
      expect(el.querySelector('[data-usa-fx-layer]'), name).toBeNull();
      expect(clean(el), name).toBe(html);
      el.remove();
    }
  });

  it('with reduced motion a one-shot effect only dims the element', async () => {
    installComponentMocks({ reducedMotion: true });
    for (const name of ONE_SHOT) {
      anims.length = 0;
      const el = mount();
      bindEffect(el, name);
      el.click();
      await vi.advanceTimersByTimeAsync(20);
      expect(anims.length, name).toBe(1);
      expect(anims[0].el, name).toBe(el);
      expect(anims[0].keyframes.flatMap((k) => Object.keys(k)).filter((p) => p !== 'opacity'), name).toEqual([]);
      expect(el.querySelector('[data-usa-fx-layer]'), name).toBeNull();
      el.remove();
    }
  });

  it('ignores a bad colour', async () => {
    const el = mount();
    bindEffect(el, 'star-fill', { color: 'red;background:url(x)' });
    el.click();
    await vi.advanceTimersByTimeAsync(20);
    expect(el.innerHTML).not.toContain('url(x)');
  });

  it('hold-fill fills while held, drains when let go early, fires once when full, and works from the keyboard', async () => {
    const el = mount();
    const html = clean(el);
    const done = vi.fn();
    el.addEventListener('usa-hold-complete', done);
    const off = bindEffect(el, 'hold-fill', { trigger: 'load', duration: 400 });
    const fill = el.querySelector('[data-usa-fx-layer="hold"]') as HTMLElement;
    expect(fill.getAttribute('aria-hidden')).toBe('true');
    expect(el.style.touchAction).toBe('pan-y');
    el.dispatchEvent(pointer('pointerdown'));
    await vi.advanceTimersByTimeAsync(200);
    const mid = Number(/scaleX\(([\d.]+)\)/.exec(fill.style.transform)![1]);
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(1);
    el.dispatchEvent(pointer('pointerup'));
    await vi.advanceTimersByTimeAsync(400);
    expect(fill.style.transform).toBe('scaleX(0.0000)');
    expect(done).not.toHaveBeenCalled();
    el.dispatchEvent(key('keydown', ' '));
    await vi.advanceTimersByTimeAsync(600);
    expect(done).toHaveBeenCalledTimes(1);
    el.dispatchEvent(key('keyup', ' '));
    await vi.advanceTimersByTimeAsync(600);
    off();
    expect(clean(el)).toBe(html);
  });

  it('swipe-dismiss follows a sideways drag, dismisses past the threshold, springs back short of it, and takes Delete', async () => {
    const el = mount();
    const html = clean(el);
    const gone = vi.fn();
    el.addEventListener('usa-dismiss', (e) => gone((e as CustomEvent).detail.direction));
    const click = vi.fn();
    el.addEventListener('click', click);
    const off = bindEffect(el, 'swipe-dismiss', { trigger: 'load' });
    expect(el.style.touchAction).toBe('pan-y');
    // short drag: springs back
    el.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 30 }));
    el.dispatchEvent(pointer('pointermove', { clientX: 140, clientY: 32 }));
    expect(el.style.transform).toContain('translateX(40.0px)');
    el.dispatchEvent(pointer('pointerup', { clientX: 140, clientY: 32 }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(click).not.toHaveBeenCalled();
    expect(gone).not.toHaveBeenCalled();
    expect(el.style.transform).toBe('');
    // vertical drag is a scroll: nothing moves
    el.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 30 }));
    el.dispatchEvent(pointer('pointermove', { clientX: 102, clientY: 80 }));
    expect(el.style.transform).toBe('');
    el.dispatchEvent(pointer('pointerup', { clientX: 102, clientY: 80 }));
    // long drag: dismissed to the right
    el.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 30 }));
    el.dispatchEvent(pointer('pointermove', { clientX: 220, clientY: 30 }));
    el.dispatchEvent(pointer('pointerup', { clientX: 220, clientY: 30 }));
    await settle();
    expect(gone).toHaveBeenLastCalledWith('right');
    el.dispatchEvent(key('keydown', 'Delete'));
    await settle();
    expect(gone).toHaveBeenLastCalledWith('left');
    expect(gone).toHaveBeenCalledTimes(2);
    off();
    expect(clean(el)).toBe(html);
  });

  it('pull-stretch stretches with resistance, springs back to rest, ignores vertical finger drags and nudges with arrows', async () => {
    const el = mount();
    const html = clean(el);
    const off = bindEffect(el, 'pull-stretch', { trigger: 'load', reach: 40 });
    el.dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
    el.dispatchEvent(pointer('pointermove', { clientX: 400, clientY: 0 }));
    const x = Number(/translate\(([-\d.]+)px/.exec(el.style.transform)![1]);
    expect(x).toBeGreaterThan(16);
    expect(x).toBeLessThan(40);
    el.dispatchEvent(pointer('pointerup', { clientX: 400, clientY: 0 }));
    await vi.advanceTimersByTimeAsync(3000);
    expect(el.style.transform).toBe('');
    el.dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }, 'touch'));
    el.dispatchEvent(pointer('pointermove', { clientX: 2, clientY: 90 }, 'touch'));
    expect(el.style.transform).toBe('');
    el.dispatchEvent(pointer('pointerup', { clientX: 2, clientY: 90 }, 'touch'));
    el.dispatchEvent(key('keydown', 'ArrowRight'));
    await vi.advanceTimersByTimeAsync(16);
    expect(el.style.transform).toContain('translate(');
    await vi.advanceTimersByTimeAsync(3000);
    expect(el.style.transform).toBe('');
    off();
    expect(clean(el)).toBe(html);
  });
});

describe('17.30 wiring: demo page, docs, package entries', () => {
  it('shows every effect on the demo page and names them in the docs', () => {
    const page = read('showcase/press-actions.html');
    const doc = read('docs/press-actions-17-30.md');
    for (const n of NAMES) expect(doc, n).toContain(`\`${n}\``);
    expect(page).toContain('ACTIONS_GROUPS');
    expect(page).toContain('../dist/components/fx-actions.js');
    expect(page).toContain('registerActionsPack()');
    expect(page).toContain('./code-drawer.js');
    for (const n of PERSISTENT) expect(page, n).toContain(n);
    expect(read('showcase/index.html')).toContain('./press-actions.html');
  });

  it('publishes the pack and one entry per effect, and lists the release everywhere', () => {
    const pkg = JSON.parse(read('package.json'));
    // this release or a later one
    expect(pkg.version.split('.').map(Number).reduce((a: number, n: number) => a * 1000 + n, 0)).toBeGreaterThanOrEqual(17030000);
    for (const p of ['./fx/actions', './components/fx-actions', ...NAMES.map((n) => `./effects/${n}`)]) expect(pkg.exports[p], p).toBeTruthy();
    expect(read('CHANGELOG.md')).toContain('## [17.30.0]');
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/press-actions.html');
    expect(read('skills/motionary/SKILL.md')).toContain('motionary/fx/actions');
    const budget = read('size-budget.json');
    for (const n of NAMES) expect(budget, n).toContain(`motionary/effects/${n}'`);
  });
});
