import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  seeded, lookAt, lidAt, blinkGap, squash, parseLines, nextLine, typedCount, peekEdge, peekTransform, bubbleDrift, dropFall,
  peelCorner, peelShapes, peelDrag, tossStart, tossStep, tossRest, mochiCharge, jumpHeight, mochiHop, splitChars, letterDelay,
  twinShift,
} from '../src/components/widgets/toy-kit-24';
import { components as cat } from '../showcase/catalog/yuidot.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, intersect } from './components-setup';

const TAGS = ['talk-buddy', 'peek-buddy', 'float-bubbles', 'peel-card', 'tile-toss', 'mochi-jump', 'twin-title', 'follow-eyes'];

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
const key = (el: Element, k: string, type = 'keydown') => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
const pointer = (type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};
const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.24 toy motion helpers', () => {
  it('seeded repeats; lookAt eases towards its reach; lidAt, blinkGap and squash', () => {
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a()]).toEqual([b(), b()]);
    expect(seeded(7)()).toBeGreaterThanOrEqual(0);
    expect(seeded(7)()).toBeLessThan(1);
    expect(lookAt(0, 0)).toEqual({ x: 0, y: 0 });
    // half the reach at 50 px, and never past the reach however far
    expect(lookAt(50, 0)).toEqual({ x: 2, y: 0 });
    expect(lookAt(-30, 40)).toEqual({ x: -1.2, y: 1.6 });
    expect(Math.hypot(lookAt(9999, 9999).x, lookAt(9999, 9999).y)).toBeLessThan(4);
    expect(lidAt(0)).toBe(0);
    expect(lidAt(80)).toBe(1);
    expect(lidAt(40)).toBe(0.71);
    expect(lidAt(160)).toBe(0);
    expect(lidAt(-5)).toBe(0);
    expect(blinkGap(0)).toBe(2200);
    expect(blinkGap(1)).toBe(5200);
    expect(blinkGap(NaN)).toBe(3700);
    expect(squash(0)).toEqual({ sx: 1, sy: 1 });
    expect(squash(1)).toEqual({ sx: 1.2, sy: 0.7 });
    expect(squash(-1)).toEqual({ sx: 0.88, sy: 1.3 });
    expect(squash(10)).toEqual(squash(1));
  });

  it('parseLines, nextLine, typedCount and splitChars', () => {
    expect(parseLines(' a | b ||c\nd ')).toEqual(['a', 'b', 'c', 'd']);
    expect(parseLines(null)).toEqual([]);
    expect(nextLine(-1, 3)).toBe(0);
    expect(nextLine(2, 3)).toBe(0);
    expect(nextLine(0, 0)).toBe(-1);
    expect(nextLine(0, 1, true, 0.9)).toBe(0);
    // random never repeats the line it just said
    expect(nextLine(1, 3, true, 0)).toBe(0);
    expect(nextLine(1, 3, true, 0.99)).toBe(2);
    expect(typedCount(0, 10)).toBe(0);
    expect(typedCount(100, 10)).toBe(2);
    expect(typedCount(1000, 10)).toBe(10);
    expect(typedCount(-1, 10)).toBe(0);
    expect(splitChars('ab')).toEqual(['a', 'b']);
    expect(splitChars(null)).toEqual([]);
  });

  it('peekEdge and peekTransform: tucked away, then out head first over every edge', () => {
    expect(peekEdge('left')).toBe('left');
    expect(peekEdge('x')).toBe('top');
    expect(peekTransform('top', 0, 56)).toBe('translate(0px, 56px)');
    expect(peekTransform('top', 1, 56)).toBe('translate(0px, 22.4px)');
    expect(peekTransform('bottom', 1, 56)).toBe('translate(0px, -22.4px) rotate(180deg)');
    expect(peekTransform('left', 1, 50, 1)).toBe('translate(0px, 0px) rotate(-90deg)');
    expect(peekTransform('right', 0.5, 40, 0.5)).toBe('translate(-30px, 0px) rotate(90deg)');
    expect(peekTransform('nope', 1, 56)).toBe(peekTransform('top', 1, 56));
  });

  it('bubbleDrift sways out of step; dropFall falls, bounces and rests', () => {
    expect(bubbleDrift(0, 0)).toEqual({ x: 0, y: 0, sx: 1, sy: 1 });
    expect(bubbleDrift(1000, 2)).toEqual({ x: -2.65, y: 7.6, sx: 0.97, sy: 1.03 });
    expect(bubbleDrift(1000, 0, 0)).toMatchObject({ x: 0, y: 0 });
    expect(dropFall(0, 100)).toEqual({ y: 0, done: false });
    expect(dropFall(100, 100)).toEqual({ y: 12, done: false });
    // on the floor after √(2h/g), then up again on the bounce
    expect(dropFall(289, 100).y).toBeCloseTo(100, 0);
    expect(dropFall(400, 100).y).toBeLessThan(100);
    expect(dropFall(5000, 100)).toEqual({ y: 100, done: true });
    expect(dropFall(10, 0)).toEqual({ y: 0, done: true });
  });

  it('peelCorner, peelShapes and peelDrag', () => {
    expect(peelCorner('tl')).toBe('tl');
    expect(peelCorner('zz')).toBe('br');
    expect(peelShapes('br', 200, 100, 40)).toEqual({
      front: 'polygon(0px 0px, 200px 0px, 200px 60px, 160px 100px, 0px 100px)',
      flap: 'polygon(200px 60px, 160px 100px, 160px 60px)',
      hole: 'polygon(200px 60px, 200px 100px, 160px 100px)',
    });
    expect(peelShapes('tl', 200, 100, 40).flap).toBe('polygon(0px 40px, 40px 0px, 40px 40px)');
    // the crease never leaves the card
    expect(peelShapes('br', 200, 100, 999).hole).toBe('polygon(200px 0px, 200px 100px, 100px 100px)');
    expect(peelDrag('br', -40, -20)).toBe(30);
    expect(peelDrag('br', 40, 20)).toBe(0);
    expect(peelDrag('tl', 40, 20)).toBe(30);
    expect(peelDrag('tr', -10, 30)).toBe(20);
  });

  it('tossStart, tossStep and tossRest: tiles fall in and come to rest on the floor, tilted', () => {
    const t0 = tossStart(0, 3, 300, 50, seeded(3));
    expect(t0.y).toBeLessThan(0);
    expect(t0.rest).toBe(false);
    expect(tossStart(2, 3, 300, 50, () => 0.5)).toEqual({ x: 233.33, y: -145, vx: 0, vy: 140, a: 0, va: 0, rest: false });
    let t = t0;
    let n = 0;
    while (!t.rest && n < 2000) {
      t = tossStep(t, 16, 300, 200, 50);
      n++;
    }
    expect(t.rest).toBe(true);
    expect(t.y).toBe(175);
    expect(Math.abs(t.a)).toBeLessThanOrEqual(18);
    expect(t.x).toBeGreaterThanOrEqual(25);
    expect(t.x).toBeLessThanOrEqual(275);
    expect(tossStep(t, 16, 300, 200, 50)).toBe(t);
    expect(tossRest(0, 3, 300, 200, 50)).toEqual({ x: 66.67, y: 175, vx: 0, vy: 0, a: -12, va: 0, rest: true });
    expect(tossRest(2, 3, 300, 200, 50).a).toBe(-4);
  });

  it('mochiCharge, jumpHeight and mochiHop', () => {
    expect([mochiCharge(0), mochiCharge(450), mochiCharge(900), mochiCharge(5000)]).toEqual([0, 0.75, 1, 1]);
    expect([jumpHeight(0), jumpHeight(1), jumpHeight(0.5), jumpHeight(2, 60)]).toEqual([14, 90, 52, 60]);
    const T = ((2 * Math.sqrt(2 * 2600 * 90)) / 2600) * 1000;
    // stretched at take-off, round at the top, squashed on landing, settled after
    expect(mochiHop(0, 90)).toEqual({ y: 0, sx: 0.92, sy: 1.18, done: false });
    expect(mochiHop(T / 2, 90)).toEqual({ y: 90, sx: 1, sy: 1, done: false });
    expect(mochiHop(T + 1, 90)).toEqual({ y: 0, sx: 1.2, sy: 0.7, done: false });
    expect(mochiHop(2000, 90)).toEqual({ y: 0, sx: 1, sy: 1, done: true });
  });

  it('letterDelay runs from the start, the end or the centre; twinShift', () => {
    expect([letterDelay(0, 5), letterDelay(4, 5)]).toEqual([0, 180]);
    expect(letterDelay(0, 5, 45, 'end')).toBe(180);
    expect([letterDelay(2, 5, 45, 'center'), letterDelay(0, 5, 45, 'center')]).toEqual([0, 90]);
    expect(twinShift(0)).toBe('translate(0px, 0px)');
    expect(twinShift(1)).toBe('translate(6px, 6px)');
    expect(twinShift(0.5, 10)).toBe('translate(5px, 5px)');
    expect(twinShift(9)).toBe('translate(9px, 9px)');
  });
});

describe('17.24 toy motion parts', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.24');
  });

  it('registers eight widgets under 17.24 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.24']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs, crediting yuidot.net', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/yuidot.html');
    const doc = read('docs/toy-motion-17-24.md');
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.24');
      for (const p of c.inspiration) {
        expect(p.site).toBe('yuidot.net');
        expect(p.url).toBe('https://yuidot.net/');
        expect(p.note.en && p.note.zh).toBeTruthy();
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
    for (const a of page.match(/<a href="https:\/\/yuidot\.net[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    // nothing from the site is reproduced: no image, video or frame from it
    expect(page).not.toMatch(/<(img|video|iframe)[^>]*yuidot/);
    expect(read('showcase/index.html')).toContain('./yuidot.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'yuidot');
    expect((COLLECTIONS as any[])[11]).toBe(tab);
    expect(tab.page).toBe('./yuidot.html');
    expect(tab.items.length).toBe(8);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/yuidot.html');
    expect(read('CHANGELOG.md')).toContain('17.24 toy motion parts');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-talk-buddy');
    // a site credit shows the site's name on the home cards, an X post its handle and 𝕏
    const home = read('showcase/home-collections.js');
    expect(home).toContain('p.site || `@${p.handle}`');
    expect(home).toContain("item.inspiration.some((p) => !p.site)");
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

  it('talk-buddy is a button that says its lines in turn, read out whole', () => {
    const el = mount<any>('<mo-talk-buddy lines="One|Two|Three" greeting="Hello" hint="Poke" label="Chat"></mo-talk-buddy>');
    const said = events(el, 'say');
    const btn = el.querySelector('button.usa-talk-btn') as HTMLButtonElement;
    const bubble = el.querySelector('.usa-talk-bubble')!;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(btn.getAttribute('aria-label')).toBe('Chat');
    expect(el.querySelector('.usa-talk-hint')!.textContent).toBe('Poke');
    expect(bubble.textContent).toBe('Hello');
    expect(bubble.getAttribute('aria-hidden')).toBe('true');
    expect(el.index).toBe(-1);
    btn.click();
    expect(said).toEqual([{ index: 0, text: 'One' }]);
    // reduced motion: the whole line at once
    expect(bubble.textContent).toBe('One');
    expect(live.textContent).toBe('One');
    expect(el.querySelector('.usa-talk')!.hasAttribute('data-said')).toBe(true);
    el.say(2);
    btn.click();
    expect(said.map((d) => d.index)).toEqual([0, 2, 0]);
    expect(el.index).toBe(0);
    el.say(99);
    expect(said.at(-1)).toEqual({ index: 1, text: 'Two' });
    const off = mount<any>('<mo-talk-buddy disabled></mo-talk-buddy>');
    const offSaid = events(off, 'say');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    off.say();
    expect(offSaid).toEqual([]);
  });

  it('peek-buddy wraps its content in a card and peeks on hover, focus, in view or always', () => {
    const el = mount<any>('<mo-peek-buddy edge="bottom" at="0.2"><p>Card <a href="#x">link</a></p></mo-peek-buddy>');
    const peeks = events(el, 'peek');
    const root = el.querySelector('.usa-peek') as HTMLElement;
    expect(root.dataset.edge).toBe('bottom');
    expect(root.style.getPropertyValue('--at')).toBe('0.2');
    expect(el.querySelector('.usa-pbd-card p')!.textContent).toBe('Card link');
    const slot = el.querySelector('.usa-peek-slot')!;
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    const face = slot.querySelector('.usa-toy-blob') as HTMLElement;
    expect(face.style.transform).toBe('translate(0px, -56px) rotate(180deg)');
    root.dispatchEvent(pointer('pointerenter', { bubbles: false }));
    expect(el.out).toBe(true);
    expect(face.style.transform).toBe('translate(0px, -22.4px) rotate(180deg)');
    root.dispatchEvent(pointer('pointerleave', { bubbles: false }));
    el.querySelector('a')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    el.hide();
    el.hide();
    expect(peeks).toEqual([{ out: true }, { out: false }, { out: true }, { out: false }]);
    const view = mount<any>('<mo-peek-buddy trigger="view"><p>Later</p></mo-peek-buddy>');
    expect(view.out).toBe(false);
    intersect(view, true);
    expect(view.out).toBe(true);
    const always = mount<any>('<mo-peek-buddy trigger="always" edge="nope"><p>Out</p></mo-peek-buddy>');
    expect(always.out).toBe(true);
    expect(always.querySelector('.usa-peek')!.getAttribute('data-edge')).toBe('top');
  });

  it('float-bubbles pops a bubble on a tap, keeps its button and forms it again', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-float-bubbles items="🍓|⭐|🎈" reform="500" label="Fun" pop-label="Burst {item}"></mo-float-bubbles>');
    const pops = events(el, 'pop');
    const root = el.querySelector('.usa-bubbles')!;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Fun');
    const btns = [...el.querySelectorAll('button.usa-bubble')] as HTMLButtonElement[];
    expect(btns.map((b) => b.getAttribute('aria-label'))).toEqual(['Burst 🍓', 'Burst ⭐', 'Burst 🎈']);
    btns[1].click();
    expect(pops).toEqual([{ index: 1, item: '⭐' }]);
    expect(btns[1].hasAttribute('data-popped')).toBe(true);
    expect(el.popped).toBe(1);
    expect(el.querySelector('[aria-live="polite"]')!.textContent).toBe('⭐ popped');
    // popped: a second tap does nothing, and it keeps focus
    btns[1].click();
    expect(pops).toHaveLength(1);
    expect(btns[1].disabled).toBe(false);
    vi.advanceTimersByTime(500);
    expect(el.popped).toBe(0);
    expect(btns[1].hasAttribute('data-popped')).toBe(false);
    el.pop(0);
    el.pop(2);
    el.pop(9);
    expect(pops.map((d) => d.index)).toEqual([1, 0, 2]);
    el.reset();
    expect(el.popped).toBe(0);
    const keep = mount<any>('<mo-float-bubbles items="a|b" reform="0"></mo-float-bubbles>');
    keep.pop(0);
    vi.advanceTimersByTime(10000);
    expect(keep.popped).toBe(1);
  });

  it('peel-card peels by its corner button and by a drag, the back unreachable until then', () => {
    const el = mount<any>('<mo-peel-card label="Lift"><div>Front</div><div>Back <a href="#b">more</a></div></mo-peel-card>');
    const changes = events(el, 'change');
    const tab = el.querySelector('button.usa-peel-tab') as HTMLButtonElement;
    const back = el.querySelector('.usa-peel-back') as HTMLElement;
    const front = el.querySelector('.usa-peel-front') as HTMLElement;
    expect(front.textContent).toBe('Front');
    expect(back.textContent).toBe('Back more');
    expect(tab.getAttribute('aria-label')).toBe('Lift');
    expect(tab.getAttribute('aria-pressed')).toBe('false');
    expect(back.hasAttribute('inert')).toBe(true);
    expect(back.getAttribute('aria-hidden')).toBe('true');
    expect(front.style.clipPath).toBe('');
    tab.click();
    expect(el.peeled).toBe(true);
    expect(tab.getAttribute('aria-pressed')).toBe('true');
    expect(back.hasAttribute('inert')).toBe(false);
    expect(back.hasAttribute('aria-hidden')).toBe(false);
    // peeled 55% of the shorter side (jsdom has no layout: 280 × 160)
    expect(front.style.clipPath).toBe(peelShapes('br', 280, 160, 88).front);
    el.toggle();
    el.toggle(false);
    expect(changes).toEqual([{ peeled: true }, { peeled: false }]);
    // a drag past half way stays peeled; a short one springs flat
    tab.dispatchEvent(pointer('pointerdown', { clientX: 300, clientY: 200 }));
    tab.dispatchEvent(pointer('pointermove', { clientX: 260, clientY: 180 }));
    tab.dispatchEvent(pointer('pointerup', { clientX: 260, clientY: 180 }));
    expect(el.peeled).toBe(false);
    tab.dispatchEvent(pointer('pointerdown', { clientX: 300, clientY: 200 }));
    tab.dispatchEvent(pointer('pointermove', { clientX: 200, clientY: 100 }));
    tab.dispatchEvent(pointer('pointerup', { clientX: 200, clientY: 100 }));
    expect(el.peeled).toBe(true);
    // the click that ends a drag does not toggle it back
    tab.click();
    expect(el.peeled).toBe(true);
    expect(changes.at(-1)).toEqual({ peeled: true });
    const pre = mount<any>('<mo-peel-card peeled corner="tl"><div>A</div><div>B</div></mo-peel-card>');
    expect(pre.peeled).toBe(true);
    expect(pre.querySelector('.usa-peel')!.getAttribute('data-corner')).toBe('tl');
  });

  it('tile-toss lays its tiles on the floor under reduced motion; flick and toss again', () => {
    const el = mount<any>('<mo-tile-toss items="A|B|C" label="Box" again-label="Again"></mo-tile-toss>');
    const tosses = events(el, 'toss');
    const lands = events(el, 'land');
    const flicks = events(el, 'flick');
    const root = el.querySelector('.usa-toss')!;
    expect(root.getAttribute('aria-label')).toBe('Box');
    const tiles = [...el.querySelectorAll('button.usa-toss-tile')] as HTMLButtonElement[];
    expect(tiles.map((t) => t.getAttribute('aria-label'))).toEqual(['A', 'B', 'C']);
    const r = tossRest(1, 3, 320, 200, 56);
    expect(tiles[1].style.transform).toBe(`translate(${r.x - 28}px, ${r.y - 28}px) rotate(${r.a}deg)`);
    expect(el.settled).toBe(true);
    tiles[2].click();
    expect(flicks).toEqual([{ index: 2, item: 'C' }]);
    const again = el.querySelector('button.usa-toss-again') as HTMLButtonElement;
    expect(again.textContent).toBe('Again');
    again.click();
    el.toss();
    expect(tosses).toEqual([{ count: 3 }, { count: 3 }]);
    expect(lands).toEqual([{ count: 3 }, { count: 3 }]);
  });

  it('mochi-jump jumps on a press, a key, a script call and a click with no pointer', () => {
    const el = mount<any>('<mo-mochi-jump label="Hop" max="60"></mo-mochi-jump>');
    const jumps = events(el, 'jump');
    const lands = events(el, 'land');
    const btn = el.querySelector('button.usa-mochi') as HTMLButtonElement;
    expect(btn.getAttribute('aria-label')).toBe('Hop');
    btn.dispatchEvent(pointer('pointerdown'));
    btn.dispatchEvent(pointer('pointerup'));
    expect(jumps).toHaveLength(1);
    expect(jumps[0].height).toBeGreaterThanOrEqual(14);
    key(btn, 'Enter');
    expect(jumps[1]).toEqual({ power: 0.3, height: 27.8 });
    key(btn, ' ');
    key(btn, ' ', 'keyup');
    expect(jumps).toHaveLength(3);
    el.jump(1);
    expect(jumps[3]).toEqual({ power: 1, height: 60 });
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
    // a pointer's click is not a second jump
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
    expect(jumps).toHaveLength(5);
    expect(lands).toHaveLength(5);
    expect(el.jumping).toBe(false);
    const off = mount<any>('<mo-mochi-jump disabled></mo-mochi-jump>');
    const offJumps = events(off, 'jump');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    off.jump();
    expect(offJumps).toEqual([]);
  });

  it('twin-title is read once, whole, and shows its twin at once under reduced motion', () => {
    const el = mount<any>('<mo-twin-title sub="Works" level="2" offset="8">HELLO</mo-twin-title>');
    const root = el.querySelector('.usa-twin') as HTMLElement;
    expect(root.getAttribute('role')).toBe('heading');
    expect(root.getAttribute('aria-level')).toBe('2');
    expect(el.querySelector('.usa-twin-row')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('.usa-twin-ch')).toHaveLength(5);
    expect((el.querySelectorAll('.usa-twin-ch')[4] as HTMLElement).style.getPropertyValue('--d')).toBe('180ms');
    expect(el.querySelector('.usa-twin-ghost')!.textContent).toBe('HELLO');
    expect([...el.querySelectorAll('span')].some((s) => s.textContent === 'HELLO, Works' && !s.closest('[aria-hidden]'))).toBe(true);
    expect(root.hasAttribute('data-in')).toBe(true);
    expect(root.hasAttribute('data-still')).toBe(true);
    expect((el.querySelector('.usa-twin-ghost') as HTMLElement).style.getPropertyValue('--shift')).toBe('translate(8px, 8px)');
    const reveals = events(el, 'reveal');
    el.replay();
    expect(reveals).toEqual([{ text: 'HELLO' }]);
    el.setAttribute('text', 'BYE');
    expect(el.querySelectorAll('.usa-twin-ch')).toHaveLength(3);
    el.removeAttribute('text');
    expect(el.querySelector('.usa-twin-ghost')!.textContent).toBe('HELLO');
    const plain = mount<any>('<mo-twin-title text="Hi"></mo-twin-title>');
    expect(plain.querySelector('.usa-twin')!.hasAttribute('role')).toBe(false);
  });

  it('follow-eyes draws its eyes, is an image only with a label, and blinks on request', () => {
    const el = mount<any>('<mo-follow-eyes count="3" label="Watching"></mo-follow-eyes>');
    const root = el.querySelector('.usa-eyes')!;
    expect(root.getAttribute('role')).toBe('img');
    expect(root.getAttribute('aria-label')).toBe('Watching');
    expect(el.querySelectorAll('.usa-eyes-ball')).toHaveLength(3);
    expect(el.querySelectorAll('.usa-eyes-pupil')).toHaveLength(3);
    const blinks = events(el, 'blink');
    el.blink();
    expect(blinks).toEqual([{ auto: false }]);
    // reduced motion: the pupils look straight ahead
    el.lookAt(500, 500);
    expect((el.querySelector('.usa-eyes-pupil') as HTMLElement).style.getPropertyValue('--px')).toMatch(/^(0px)?$/);
    const plain = mount<any>('<mo-follow-eyes count="99"></mo-follow-eyes>');
    expect(plain.querySelector('.usa-eyes')!.getAttribute('aria-hidden')).toBe('true');
    expect(plain.querySelectorAll('.usa-eyes-ball')).toHaveLength(6);
  });
});
