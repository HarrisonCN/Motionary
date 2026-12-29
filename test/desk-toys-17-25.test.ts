import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  cradleSwing, cradleClicks, cradleLift, globeFloor, flakeStart, globeShake, flakeStep, stampPress, stampTilt, stampSpot,
  sandLevels, hourglassFlip, clockLabel, DIE_FACES, dieValue, dieTarget, dieRoll, crackPhase, tinePoints, rakeAngle,
  grooveAlpha, padTear, padFall,
} from '../src/components/widgets/desk-kit-25';
import { components as cat } from '../showcase/catalog/desk-toys.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['newton-cradle', 'snow-globe', 'rubber-stamp', 'hourglass', 'dice-roll', 'fortune-cookie', 'sand-rake', 'tear-pad'];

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
const pointer = (type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, button: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};
const press = (el: Element, init: Record<string, unknown> = {}) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, ...init } as MouseEventInit));
const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.25 desk toy helpers', () => {
  it('cradleSwing takes turns between the end balls and dies down; cradleClicks; cradleLift', () => {
    expect(cradleSwing(0)).toEqual({ left: -30, right: 0, done: false });
    expect(cradleSwing(550)).toEqual({ left: 0, right: 24.28, done: false });
    expect(cradleSwing(1100)).toEqual({ left: -19.65, right: 0, done: false });
    // the right ball lifted swings first
    expect(cradleSwing(0, -20)).toEqual({ left: 0, right: 20, done: false });
    expect(cradleSwing(20000)).toEqual({ left: 0, right: 0, done: true });
    for (let t = 0; t < 6000; t += 37) {
      const s = cradleSwing(t);
      expect(s.left).toBeLessThanOrEqual(0);
      expect(s.right).toBeGreaterThanOrEqual(0);
      expect(s.left === 0 || s.right === 0).toBe(true);
    }
    expect([cradleClicks(0), cradleClicks(300), cradleClicks(550), cradleClicks(1100), cradleClicks(-5)]).toEqual([0, 1, 1, 2, 0]);
    expect([cradleLift(0), cradleLift(45), cradleLift(-45), cradleLift(500), cradleLift(90, 90, 80)]).toEqual([0, 30, -30, 50, 80]);
  });

  it('globeFloor, flakeStart, globeShake and flakeStep: snow rests, whirls up and settles again', () => {
    expect([globeFloor(200), globeFloor(200, 0.5), globeFloor(-3)]).toEqual([160, 100, 0]);
    const f = flakeStart(0, 4, 200, 200, () => 0.5);
    expect(f).toEqual({ x: 43, y: 160, vx: 0, vy: 0, rest: true });
    expect(flakeStart(3, 4, 200, 200, () => 0.5).x).toBe(157);
    expect(flakeStep(f, 16, 200, 200)).toBe(f);
    expect(globeShake(f, 1, () => 0.5)).toEqual({ x: 43, y: 160, vx: 0, vy: -370, rest: false });
    expect(globeShake(f, 0, () => 0.5).vy).toBe(0);
    let s = globeShake(flakeStart(1, 4, 200, 200, () => 0.3), 1, () => 0.9);
    let top = s.y;
    let n = 0;
    while (!s.rest && n < 2000) {
      s = flakeStep(s, 16, 200, 200);
      top = Math.min(top, s.y);
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(200);
      // drifts down slowly: never faster than its top speed
      expect(s.vy).toBeLessThanOrEqual(42);
      n++;
    }
    expect(top).toBeLessThan(100);
    expect(s.rest).toBe(true);
    expect(s.y).toBe(160);
    expect(n).toBeGreaterThan(60);
  });

  it('stampPress drops, squashes and lifts; stampTilt and stampSpot', () => {
    expect(stampPress(0)).toEqual({ y: -70, sy: 1, ink: 0, done: false });
    expect(stampPress(92)).toEqual({ y: -52.5, sy: 1, ink: 0, done: false });
    expect(stampPress(230)).toEqual({ y: 0, sy: 0.86, ink: 1, done: false });
    expect(stampPress(300)).toEqual({ y: -23.97, sy: 1, ink: 1, done: false });
    expect(stampPress(460)).toEqual({ y: -70, sy: 1, ink: 1, done: true });
    expect([stampTilt(0), stampTilt(1), stampTilt(0.5), stampTilt(0.75)]).toEqual([-9, 9, 0, 4.5]);
    expect(stampSpot(0, 0, 300, 200)).toEqual({ x: 48, y: 48 });
    expect(stampSpot(150, 100, 300, 200)).toEqual({ x: 150, y: 100 });
    expect(stampSpot(400, 500, 300, 200)).toEqual({ x: 252, y: 152 });
    // paper smaller than the mark: the middle
    expect(stampSpot(10, 10, 50, 50)).toEqual({ x: 25, y: 25 });
  });

  it('sandLevels, hourglassFlip and clockLabel', () => {
    expect(sandLevels(0)).toEqual({ top: 1, bottom: 0 });
    expect(sandLevels(0.5)).toEqual({ top: 0.79, bottom: 0.21 });
    expect(sandLevels(0.875)).toEqual({ top: 0.5, bottom: 0.5 });
    expect(sandLevels(1)).toEqual({ top: 0, bottom: 1 });
    expect(sandLevels(2)).toEqual({ top: 0, bottom: 1 });
    expect([hourglassFlip(10000, 60000), hourglassFlip(-1, 60000), hourglassFlip(99999, 60000)]).toEqual([50000, 60000, 0]);
    expect([clockLabel(0), clockLabel(4200), clockLabel(90000), clockLabel(3723000), clockLabel(-5)]).toEqual(['0:00', '0:05', '1:30', '1:02:03', '0:00']);
  });

  it('DIE_FACES, dieValue, dieTarget and dieRoll', () => {
    expect(Object.keys(DIE_FACES)).toEqual(['1', '2', '3', '4', '5', '6']);
    expect([dieValue(0), dieValue(0.5), dieValue(0.99), dieValue(1), dieValue(-1)]).toEqual([1, 4, 6, 6, 1]);
    expect(dieTarget(6)).toEqual({ x: 720, y: 900 });
    // always forwards from where it is, then two more turns
    expect(dieTarget(3, { x: 100, y: 370 })).toEqual({ x: 990, y: 1440 });
    expect(dieTarget(1, { x: 0, y: 0 }, 0)).toEqual({ x: 0, y: 0 });
    const to = { x: 720, y: 900 };
    expect(dieRoll(0, { x: 0, y: 0 }, to)).toEqual({ x: 0, y: 0, lift: 0, done: false });
    expect(dieRoll(225, { x: 0, y: 0 }, to)).toEqual({ x: 416.25, y: 520.31, lift: 25.5, done: false });
    expect(dieRoll(450, { x: 0, y: 0 }, to)).toEqual({ x: 630, y: 787.5, lift: 0, done: false });
    expect(dieRoll(900, { x: 0, y: 0 }, to)).toEqual({ x: 720, y: 900, lift: 0, done: true });
  });

  it('crackPhase wobbles, splits with an overshoot, then slides the slip out', () => {
    expect(crackPhase(0)).toEqual({ wobble: 0, split: 0, slip: 0, done: false });
    expect(crackPhase(140)).toEqual({ wobble: -3.5, split: 0, slip: 0, done: false });
    expect(crackPhase(280)).toEqual({ wobble: 0, split: 0, slip: 0, done: false });
    expect(crackPhase(470).split).toBe(1.02);
    expect(crackPhase(660)).toEqual({ wobble: 0, split: 1, slip: 0.46, done: false });
    expect(crackPhase(800).slip).toBe(0.83);
    expect(crackPhase(1100)).toEqual({ wobble: 0, split: 1, slip: 1, done: true });
  });

  it('tinePoints lie across the stroke; rakeAngle and grooveAlpha', () => {
    expect(tinePoints(100, 50, 0, 3, 10)).toEqual([{ x: 100, y: 40 }, { x: 100, y: 50 }, { x: 100, y: 60 }]);
    expect(tinePoints(0, 0, Math.PI / 2, 2, 10)).toEqual([{ x: 5, y: 0 }, { x: -5, y: 0 }]);
    expect(tinePoints(5, 5, 0, 1)).toEqual([{ x: 5, y: 5 }]);
    expect([rakeAngle(10, 0), rakeAngle(0, 10), rakeAngle(1, 0, 2), rakeAngle(-10, 0)]).toEqual([0, 1.571, 2, 3.142]);
    expect([grooveAlpha(5000), grooveAlpha(5000, 10000), grooveAlpha(20000, 10000), grooveAlpha(-1, 100)]).toEqual([1, 0.5, 0, 1]);
  });

  it('padTear and padFall', () => {
    expect([padTear(0, 0, 100), padTear(0, 45, 100), padTear(0, 22.5, 100), padTear(-30, 0, 100), padTear(0, -50, 100)]).toEqual([0, 1, 0.5, 0.53, 0]);
    expect(padFall(0)).toEqual({ x: 0, y: 0, a: 0, o: 1, done: false });
    expect(padFall(360)).toEqual({ x: 117.25, y: 86.4, a: 29.75, o: 0.75, done: false });
    expect(padFall(360, -1)).toEqual({ x: -117.25, y: 86.4, a: -29.75, o: 0.75, done: false });
    expect(padFall(720)).toEqual({ x: 150, y: 367.2, a: 34, o: 0, done: true });
    expect(padFall(9999)).toEqual(padFall(720));
  });
});

describe('17.25 desk toys', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.25');
  });

  it('registers eight widgets under 17.25 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.25']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/desk-toys.html');
    const doc = read('docs/desk-toys-17-25.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.25');
      expect(c.entry).toBe('widgets');
      // original work: no outside credit
      expect(c.inspiration).toBeUndefined();
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(page.match(/<output class="log"/g)?.length).toBe(8);
    expect(read('showcase/index.html')).toContain('./desk-toys.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'desk-toys');
    expect((COLLECTIONS as any[])[10]).toBe(tab);
    expect(tab.page).toBe('./desk-toys.html');
    expect(tab.items.length).toBe(8);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/desk-toys.html');
    expect(read('CHANGELOG.md')).toContain('17.25 desk toys');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-newton-cradle');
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

  it('newton-cradle swings on a press, a script call and a drag of an end ball', () => {
    const el = mount<any>('<mo-newton-cradle count="9" amp="20" label="Swing"></mo-newton-cradle>');
    const swings = events(el, 'swing');
    const settles = events(el, 'settle');
    const btn = el.querySelector('button.usa-cradle') as HTMLButtonElement;
    expect(btn.getAttribute('aria-label')).toBe('Swing');
    // count is kept to 3–7
    expect(el.querySelectorAll('.usa-cradle-arm').length).toBe(7);
    expect(el.querySelectorAll('[data-end]').length).toBe(2);
    expect([...el.querySelectorAll('.usa-cradle-arm')].every((a) => a.getAttribute('aria-hidden') === 'true')).toBe(true);
    btn.click();
    expect(swings).toEqual([{ amp: 20 }]);
    // reduced motion: it comes to rest at once
    expect(settles).toEqual([{ clicks: 0 }]);
    expect(el.swinging).toBe(false);
    el.swing(-45);
    expect(swings.at(-1)).toEqual({ amp: -45 });
    el.swing(200);
    expect(swings.at(-1)).toEqual({ amp: 60 });
    // pull the right ball out 55 px on a 110 px string and let go: 30°, swung from the right
    const right = el.querySelector('[data-end="right"] .usa-cradle-ball')!;
    right.dispatchEvent(pointer('pointerdown', { clientX: 100 }));
    btn.dispatchEvent(pointer('pointermove', { clientX: 155 }));
    btn.dispatchEvent(pointer('pointerup', { clientX: 155 }));
    expect(swings.at(-1)).toEqual({ amp: -30 });
    const n = swings.length;
    // the click that ends the drag does not swing it again
    press(btn);
    expect(swings.length).toBe(n);
    press(btn);
    expect(swings.length).toBe(n + 1);
    // a middle ball can't be dragged; an end ball only lifts outwards
    el.querySelector('[data-end="left"] .usa-cradle-ball')!.dispatchEvent(pointer('pointerdown', { clientX: 100 }));
    btn.dispatchEvent(pointer('pointermove', { clientX: 160 }));
    btn.dispatchEvent(pointer('pointerup', { clientX: 160 }));
    expect(swings.length).toBe(n + 1);
    const off = mount<any>('<mo-newton-cradle disabled></mo-newton-cradle>');
    const offSwings = events(off, 'swing');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    off.swing();
    expect(offSwings).toEqual([]);
  });

  it('snow-globe keeps its scene, shakes on a press, a drag and a script call', () => {
    const el = mount<any>('<mo-snow-globe flakes="500" seed="3" label="Shake"><b>Home</b></mo-snow-globe>');
    const shakes = events(el, 'shake');
    const settles = events(el, 'settle');
    const dome = el.querySelector('button.usa-globe-dome') as HTMLButtonElement;
    expect(dome.getAttribute('aria-label')).toBe('Shake');
    expect(el.querySelector('.usa-globe-scene b')!.textContent).toBe('Home');
    expect(el.querySelector('.usa-globe-scene')!.getAttribute('aria-hidden')).toBe('true');
    // flakes are kept to 6–120, lying on the floor
    const flakes = el.querySelectorAll('.usa-globe-flake');
    expect(flakes.length).toBe(120);
    expect((flakes[0] as HTMLElement).style.transform).toMatch(/^translate\([\d.]+px, 144px\)$/);
    expect(el.settled).toBe(true);
    dome.click();
    expect(shakes).toEqual([{ power: 1 }]);
    expect(settles).toEqual([{ flakes: 120 }]);
    // shaking side to side: each change of direction is a shake
    dome.dispatchEvent(pointer('pointerdown', { clientX: 0 }));
    dome.dispatchEvent(pointer('pointermove', { clientX: 30 }));
    dome.dispatchEvent(pointer('pointermove', { clientX: 0 }));
    dome.dispatchEvent(pointer('pointerup', { clientX: 0 }));
    expect(shakes.slice(1)).toEqual([{ power: 0.6 }, { power: 0.6 }]);
    press(dome);
    expect(shakes.length).toBe(3);
    el.shake(0.01);
    expect(shakes.at(-1)).toEqual({ power: 0.1 });
    const off = mount<any>('<mo-snow-globe disabled></mo-snow-globe>');
    const offShakes = events(off, 'shake');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    off.shake();
    expect(offShakes).toEqual([]);
  });

  it('rubber-stamp leaves a mark where it is pressed, near the middle from the keyboard, and keeps max marks', () => {
    const el = mount<any>('<mo-rubber-stamp text="OK" shape="round" max="2" label="Stamp it"></mo-rubber-stamp>');
    const got = events(el, 'stamp');
    const paper = el.querySelector('button.usa-stamp-paper') as HTMLButtonElement;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(paper.getAttribute('aria-label')).toBe('Stamp it');
    expect(el.querySelector('.usa-stamp')!.getAttribute('data-shape')).toBe('round');
    expect(el.querySelector('.usa-stamp-marks')!.getAttribute('aria-hidden')).toBe('true');
    // jsdom has no layout: the paper reads as 320 × 220 and a mark 96 px across
    press(paper, { clientX: 100, clientY: 60 });
    expect(got).toEqual([{ x: 100, y: 60, count: 1 }]);
    const mark = el.querySelector('.usa-stamp-mark') as HTMLElement;
    expect(mark.textContent).toBe('OK');
    expect(mark.style.left).toBe('100px');
    expect(Math.abs(parseFloat(mark.style.getPropertyValue('--tilt')))).toBeLessThanOrEqual(9);
    expect(live.textContent).toBe('OK (1)');
    // kept on the paper
    press(paper, { clientX: 5, clientY: 999 });
    expect(got.at(-1)).toEqual({ x: 48, y: 172, count: 2 });
    // Enter or Space: a click with no pointer, near the middle
    paper.click();
    const mid = got.at(-1);
    expect(Math.abs(mid.x - 160)).toBeLessThanOrEqual(20);
    expect(Math.abs(mid.y - 110)).toBeLessThanOrEqual(20);
    expect(mid.count).toBe(2);
    expect(el.count).toBe(2);
    expect(live.textContent).toBe('OK (3)');
    el.stamp(200, 100);
    expect(got.at(-1)).toEqual({ x: 200, y: 100, count: 2 });
    el.clear();
    expect(el.count).toBe(0);
    expect(live.textContent).toBe('');
    const plain = mount<any>('<mo-rubber-stamp text="  "></mo-rubber-stamp>');
    plain.stamp();
    expect(plain.querySelector('.usa-stamp-mark')!.textContent).toBe('Approved');
    expect(plain.querySelector('.usa-stamp')!.getAttribute('data-shape')).toBe('rect');
  });

  it('hourglass starts run out, flips to time a run, flips back mid-way and ends on time', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-hourglass duration="5" label="Flip"></mo-hourglass>');
    const flips = events(el, 'flip');
    const done = events(el, 'done');
    const glass = el.querySelector('button.usa-hour-glass') as HTMLButtonElement;
    const time = el.querySelector('.usa-hour-time') as HTMLElement;
    expect(glass.getAttribute('aria-label')).toBe('Flip');
    expect(glass.getAttribute('aria-describedby')).toBe(time.id);
    expect(time.textContent).toBe('0:00');
    expect(el.running).toBe(false);
    expect(el.remaining).toBe(0);
    expect((el.querySelector('[data-bottom] .usa-hour-sand') as HTMLElement).style.getPropertyValue('--fill')).toBe('1');
    glass.click();
    expect(flips).toEqual([{ remaining: 5000 }]);
    expect(el.running).toBe(true);
    expect(time.textContent).toBe('0:05');
    expect((el.querySelector('[data-top] .usa-hour-sand') as HTMLElement).style.getPropertyValue('--fill')).toBe('1');
    expect(el.querySelector('.usa-hour')!.hasAttribute('data-running')).toBe(true);
    vi.advanceTimersByTime(4999);
    expect(done).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(done).toEqual([{ duration: 5000 }]);
    expect(el.running).toBe(false);
    expect(time.textContent).toBe('0:00');
    el.flip();
    el.reset();
    expect(el.running).toBe(false);
    vi.advanceTimersByTime(10000);
    expect(done.length).toBe(1);
    const auto = mount<any>('<mo-hourglass duration="90" autostart></mo-hourglass>');
    expect(auto.running).toBe(true);
    expect(auto.querySelector('.usa-hour-time')!.textContent).toBe('1:30');
  });

  it('dice-roll lands on new faces and reads the total; values, seed and limits', () => {
    const el = mount<any>('<mo-dice-roll count="3" value="6,1,9" total-label="{values} = {total}" label="Throw"></mo-dice-roll>');
    const rolls = events(el, 'roll');
    const tray = el.querySelector('button.usa-dice-tray') as HTMLButtonElement;
    const total = el.querySelector('.usa-dice-total')!;
    expect(tray.getAttribute('aria-label')).toBe('Throw');
    expect(total.getAttribute('aria-live')).toBe('polite');
    expect(el.querySelectorAll('.usa-die').length).toBe(3);
    expect(el.querySelectorAll('.usa-die')[0].querySelectorAll('.usa-die-face').length).toBe(6);
    expect(el.querySelectorAll('.usa-die-face[data-f="5"] .usa-die-pip').length).toBe(3 * 5);
    // a value out of range falls back to the default face (5 for the first die, 3 for the others)
    expect(el.values).toEqual([6, 1, 3]);
    expect((el.querySelector('.usa-die') as HTMLElement).style.getPropertyValue('--ry')).toBe('180deg');
    el.roll([2, 4, 6]);
    expect(rolls).toEqual([{ values: [2, 4, 6], total: 12 }]);
    expect(total.textContent).toBe('2 + 4 + 6 = 12');
    tray.click();
    const v = rolls.at(-1).values;
    expect(v.length).toBe(3);
    expect(v.every((n: number) => n >= 1 && n <= 6)).toBe(true);
    expect(rolls.at(-1).total).toBe(v[0] + v[1] + v[2]);
    expect(el.rolling).toBe(false);
    // the same seed throws the same
    const a = mount<any>('<mo-dice-roll seed="9"></mo-dice-roll>');
    const b = mount<any>('<mo-dice-roll seed="9"></mo-dice-roll>');
    a.roll();
    a.roll();
    b.roll();
    b.roll();
    expect(a.values).toEqual(b.values);
    expect(a.querySelector('.usa-dice-total')!.textContent).toBe(`Total ${a.values[0] + a.values[1]}`);
    const one = mount<any>('<mo-dice-roll count="0" disabled></mo-dice-roll>');
    expect(one.querySelectorAll('.usa-die').length).toBe(1);
    const oneRolls = events(one, 'roll');
    one.roll();
    expect(oneRolls).toEqual([]);
  });

  it('fortune-cookie cracks to show its fortunes in turn, read out; another cookie puts it back', () => {
    const el = mount<any>('<mo-fortune-cookie fortunes="One|Two" again-label="More" label="Open"></mo-fortune-cookie>');
    const cracks = events(el, 'crack');
    const mends = events(el, 'mend');
    const btn = el.querySelector('button.usa-cookie-btn') as HTMLButtonElement;
    const again = el.querySelector('button.usa-cookie-again') as HTMLButtonElement;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(btn.getAttribute('aria-label')).toBe('Open');
    expect(again.textContent).toBe('More');
    expect(again.hidden).toBe(true);
    expect(el.index).toBe(-1);
    btn.click();
    expect(cracks).toEqual([{ index: 0, text: 'One' }]);
    expect(el.open).toBe(true);
    expect(live.textContent).toBe('One');
    expect(el.querySelector('.usa-cookie-slip')!.textContent).toBe('One');
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(btn.style.getPropertyValue('--split')).toBe('1');
    expect(again.hidden).toBe(false);
    // already open: nothing more
    btn.click();
    expect(cracks.length).toBe(1);
    again.focus();
    again.click();
    expect(mends).toEqual([{ index: 0 }]);
    expect(el.open).toBe(false);
    expect(again.hidden).toBe(true);
    expect(document.activeElement).toBe(btn);
    expect(btn.hasAttribute('aria-disabled')).toBe(false);
    expect(live.textContent).toBe('');
    btn.click();
    expect(cracks.at(-1)).toEqual({ index: 1, text: 'Two' });
    el.mend();
    el.crack(0);
    expect(cracks.at(-1)).toEqual({ index: 0, text: 'One' });
    const plain = mount<any>('<mo-fortune-cookie></mo-fortune-cookie>');
    plain.crack();
    expect(plain.querySelector('.usa-cookie-slip')!.textContent).toBe('A small step today saves a long walk tomorrow.');
    expect((plain.querySelector('.usa-cookie-again') as HTMLElement).textContent).toBe('Another cookie');
  });

  it('sand-rake rakes by pointer and by arrow keys, counts strokes and smooths', () => {
    const el = mount<any>('<mo-sand-rake tines="20" stones="9" smooth-label="Level" label="Sand"></mo-sand-rake>');
    const rakes = events(el, 'rake');
    const smooths = events(el, 'smooth');
    const tray = el.querySelector('.usa-rake-tray') as HTMLElement;
    const tool = el.querySelector('.usa-rake-tool') as HTMLElement;
    const count = el.querySelector('.usa-rake-count')!;
    expect(tray.getAttribute('role')).toBe('img');
    expect(tray.getAttribute('aria-label')).toBe('Sand');
    expect(tray.tabIndex).toBe(0);
    // stones kept to 0–5, tines to 1–9
    expect(el.querySelectorAll('.usa-rake-stone').length).toBe(5);
    expect(tool.style.getPropertyValue('--w')).toBe(`${8 * 9}px`);
    expect(count.textContent).toBe('0');
    // jsdom has no layout: the tray reads as 320 × 220 and the rake starts in the middle
    expect(tool.style.getPropertyValue('--tx')).toBe('160px');
    key(tray, 'ArrowRight');
    expect(tool.style.getPropertyValue('--tx')).toBe('176px');
    key(tray, 'ArrowDown', { shiftKey: true });
    expect(tool.style.getPropertyValue('--ty')).toBe('158px');
    // a held key keeps raking the same stroke
    key(tray, 'ArrowDown', { repeat: true });
    expect(tool.style.getPropertyValue('--ty')).toBe('174px');
    expect(rakes).toEqual([{ strokes: 1 }, { strokes: 2 }]);
    expect(count.textContent).toBe('2');
    tray.dispatchEvent(pointer('pointerdown', { clientX: 20, clientY: 20 }));
    tray.dispatchEvent(pointer('pointermove', { clientX: 120, clientY: 20 }));
    tray.dispatchEvent(pointer('pointerup', { clientX: 120, clientY: 20 }));
    expect(rakes.at(-1)).toEqual({ strokes: 3 });
    // a press with no move is not a stroke
    tray.dispatchEvent(pointer('pointerdown', { clientX: 50, clientY: 50 }));
    tray.dispatchEvent(pointer('pointerup', { clientX: 50, clientY: 50 }));
    expect(rakes.length).toBe(3);
    expect(el.strokes).toBe(3);
    (el.querySelector('.usa-rake-smooth') as HTMLButtonElement).click();
    expect(smooths).toEqual([{ strokes: 3 }]);
    expect(el.strokes).toBe(0);
    expect(count.textContent).toBe('0');
    expect(el.querySelector('[aria-live="polite"]')!.textContent).toBe('Level');
    const off = mount<any>('<mo-sand-rake disabled></mo-sand-rake>');
    const offRakes = events(off, 'rake');
    const offTray = off.querySelector('.usa-rake-tray') as HTMLElement;
    expect(offTray.tabIndex).toBe(-1);
    expect(offTray.getAttribute('aria-disabled')).toBe('true');
    key(offTray, 'ArrowLeft');
    expect(offRakes).toEqual([]);
  });

  it('tear-pad tears its sheets by the button, a pull and a script call, then restacks', () => {
    const el = mount<any>('<mo-tear-pad label="Rip" again-label="Again" empty-label="Empty"><p>A</p><p>B</p><p>C</p></mo-tear-pad>');
    const tears = events(el, 'tear');
    const restacks = events(el, 'restack');
    const btn = el.querySelector('button.usa-pad-tear') as HTMLButtonElement;
    const sheets = [...el.querySelectorAll('.usa-pad-sheet')] as HTMLElement[];
    const live = el.querySelector('[aria-live="polite"]')!;
    const empty = el.querySelector('.usa-pad-empty') as HTMLElement;
    expect(sheets.map((s) => s.textContent)).toEqual(['A', 'B', 'C']);
    expect(btn.textContent).toBe('Rip');
    expect(empty.hidden).toBe(true);
    // only the top sheet can be read or reached
    expect(sheets[0].hasAttribute('data-top')).toBe(true);
    expect(sheets[0].hasAttribute('inert')).toBe(false);
    expect(sheets[1].hasAttribute('inert')).toBe(true);
    expect(sheets[1].getAttribute('aria-hidden')).toBe('true');
    btn.click();
    expect(tears).toEqual([{ index: 0, left: 2 }]);
    expect(sheets[0].hasAttribute('data-torn')).toBe(true);
    expect(sheets[1].hasAttribute('data-top')).toBe(true);
    expect(live.textContent).toBe('B');
    expect(el.index).toBe(1);
    expect(el.left).toBe(2);
    // a pull past 45% of the sheet (jsdom: 170 px) tears it; a short one does not
    const stack = el.querySelector('.usa-pad-stack') as HTMLElement;
    sheets[1].firstElementChild!.dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
    stack.dispatchEvent(pointer('pointermove', { clientX: 0, clientY: 40 }));
    stack.dispatchEvent(pointer('pointerup', { clientX: 0, clientY: 40 }));
    expect(tears.length).toBe(1);
    sheets[1].dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
    stack.dispatchEvent(pointer('pointermove', { clientX: -120, clientY: 10 }));
    stack.dispatchEvent(pointer('pointerup', { clientX: -120, clientY: 10 }));
    expect(tears.at(-1)).toEqual({ index: 1, left: 1 });
    // a sheet below the top one can't be pulled
    sheets[0].dispatchEvent(pointer('pointerdown', { clientX: 0, clientY: 0 }));
    stack.dispatchEvent(pointer('pointermove', { clientX: 0, clientY: 160 }));
    stack.dispatchEvent(pointer('pointerup', { clientX: 0, clientY: 160 }));
    expect(tears.length).toBe(2);
    btn.focus();
    el.tear(-1);
    expect(tears.at(-1)).toEqual({ index: 2, left: 0 });
    expect(empty.hidden).toBe(false);
    expect(live.textContent).toBe('Empty');
    expect(btn.textContent).toBe('Again');
    expect(document.activeElement).toBe(btn);
    el.tear();
    expect(tears.length).toBe(3);
    btn.click();
    expect(restacks).toEqual([{ count: 3 }]);
    expect(el.index).toBe(0);
    expect(sheets[0].hasAttribute('data-top')).toBe(true);
    expect(btn.textContent).toBe('Rip');
    const items = mount<any>('<mo-tear-pad items="Mon|Tue"></mo-tear-pad>');
    expect([...items.querySelectorAll('.usa-pad-sheet')].map((s) => s.textContent)).toEqual(['Mon', 'Tue']);
    const plain = mount<any>('<mo-tear-pad></mo-tear-pad>');
    expect(plain.left).toBe(5);
  });
});
