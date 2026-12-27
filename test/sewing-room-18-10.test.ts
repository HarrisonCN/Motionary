import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  STITCH, perInch, seamMm, stitchKind, lenText, IDEAL_TENSION, fabricWeight, lockAt, tensionWord, dotsFor, FABRIC_MAX, fabricOf,
  canSteam, bobbinHolds, windAfter, ALLOWANCES, snapAllowance, inchText, SIZES, parseSizes, sizeFor, pickSize, cutLength,
  fabricCost, fabricArea, HEART, hoopProgress, repeatOf, LIGNES, ligneMm, holeLength, snapGrain, grainWord, stretchAt, HOLES,
  pairKey, buttonPattern,
} from '../src/components/widgets/sew-kit-18';
import { REST_FEEL_ATTR } from '../src/components/physics/rest-feel';
import { PRESS_FEEL_ATTR } from '../src/components/physics/press-feel';
import { components as cat } from '../showcase/catalog/sewing-room.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.10 "Sewing room": twelve sewing-room pieces built on the 18 feel from the start: the press sinks and lands on
// spring.alive, the parts that give off light breathe in light only (family `glow`, ±3 %), nothing moves at rest,
// `data-mo-era="17"` adds nothing and reduced motion keeps everything still.

const TAGS = ['sewing-machine', 'thread-tension', 'steam-iron', 'bobbin-winder', 'seam-gauge', 'size-chart', 'fabric-bolt', 'embroidery-hoop', 'knitting-counter', 'button-gauge', 'grainline', 'button-sewing'];
const html = document.documentElement;
const read = (f: string) => readFileSync(f, 'utf8');
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const pointer = (el: Element, type: string, x = 0, y = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
const press = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
const box = (el: Element, w: number, h: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: w, bottom: h, width: w, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
const q = <T extends Element = HTMLElement>(el: Element, sel: string) => el.querySelector(sel) as T;

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  html.removeAttribute('data-mo-era');
});

describe('18.10 sewing room maths', () => {
  it('stitches: per inch, the seam, the kind and lengths in words', () => {
    expect(STITCH).toEqual({ minLen: 0.5, maxLen: 5, maxWidth: 7 });
    expect(perInch(2.5)).toBe(10.2);
    expect(perInch(2)).toBe(12.7);
    expect(seamMm(10, 2.5)).toBe(25);
    expect(seamMm(-3, 2.5)).toBe(0);
    expect(stitchKind(0)).toBe('straight');
    expect(stitchKind(3)).toBe('zigzag');
    expect(lenText(25)).toBe('2.5 cm');
    expect(lenText(8)).toBe('8 mm');
  });
  it('tension: the lock by fabric weight, and its word', () => {
    expect(IDEAL_TENSION).toEqual({ light: 3.5, medium: 4.5, heavy: 5.5 });
    expect(fabricWeight('Heavy')).toBe('heavy');
    expect(fabricWeight('denim')).toBe('medium');
    expect(lockAt(4.5, 4.5)).toBe(0);
    expect(lockAt(6.5, 4.5)).toBe(1);
    expect(lockAt(9, 3.5)).toBe(1);
    expect(lockAt(3, 4.5)).toBe(-0.75);
    expect(tensionWord(0.2)).toBe('balanced');
    expect(tensionWord(0.5)).toBe('too tight');
    expect(tensionWord(-0.75)).toBe('too loose');
  });
  it('iron dots, fabric limits and steam; bobbins', () => {
    expect([0, 110, 120, 150, 160].map(dotsFor)).toEqual([0, 1, 2, 2, 3]);
    expect(FABRIC_MAX.silk).toBe(110);
    expect(fabricOf('LINEN')).toBe('linen');
    expect(fabricOf('felt')).toBe('cotton');
    expect(canSteam(110)).toBe(false);
    expect(canSteam(150)).toBe(true);
    expect(bobbinHolds(50)).toBe(120);
    expect(bobbinHolds(30)).toBe(72);
    expect(bobbinHolds(200)).toBe(288);
    expect(windAfter(0, 1000, 8, 120)).toBe(8);
    expect(windAfter(118, 1000, 8, 120)).toBe(120);
    expect(windAfter(5, -10, 8, 120)).toBe(5);
  });
  it('seam allowances snap and read in eighths of an inch', () => {
    expect(ALLOWANCES.map((a) => a.mm)).toEqual([6, 10, 15, 25]);
    expect(snapAllowance(16)).toBe(15);
    expect(snapAllowance(14)).toBe(15);
    expect(snapAllowance(12)).toBe(12);
    expect(snapAllowance(24)).toBe(25);
    expect(inchText(15)).toBe('⅝');
    expect(inchText(25)).toBe('1');
    expect(inchText(32)).toBe('1 ¼');
    expect(inchText(0)).toBe('0');
  });
  it('sizes: the size each measurement needs, and the largest decides', () => {
    expect(SIZES.length).toBe(7);
    expect(parseSizes('S:84/66/90, M:88/70/94').map((s) => s.name)).toEqual(['S', 'M']);
    expect(parseSizes('S:84/66/90').length).toBe(7);
    expect(sizeFor(88, 'bust')).toBe(2);
    expect(sizeFor(200, 'hip')).toBe(6);
    expect(pickSize(88, 70, 94)).toEqual({ size: 2, by: 'bust' });
    expect(pickSize(90, 72, 99)).toEqual({ size: 4, by: 'hip' });
    expect(pickSize(80, 90, 86)).toEqual({ size: 6, by: 'waist' });
  });
  it('fabric, the hoop, rows, buttons, grain and button patterns', () => {
    expect(cutLength(1.23)).toBe(1.3);
    expect(cutLength(1.1)).toBe(1.1);
    expect(fabricCost(1.5, 12)).toBe(18);
    expect(fabricArea(1.5, 140)).toBe(2.1);
    expect(HEART.length).toBe(64);
    expect(hoopProgress([]).total).toBe(32);
    const done = HEART.map((p) => !!p);
    done[0] = true;
    expect(hoopProgress(done)).toEqual({ done: 32, total: 32, mistakes: 1 });
    expect(repeatOf(0, 8)).toEqual({ row: 0, repeats: 0 });
    expect(repeatOf(5, 8)).toEqual({ row: 5, repeats: 0 });
    expect(repeatOf(8, 8)).toEqual({ row: 8, repeats: 1 });
    expect(repeatOf(9, 8)).toEqual({ row: 1, repeats: 1 });
    expect(LIGNES[0]).toBe(14);
    expect(ligneMm(24)).toBe(15.2);
    expect(holeLength(24)).toBe(18.2);
    expect(holeLength(28, 2)).toBe(19.8);
    expect([2, 44, 40, 88].map(snapGrain)).toEqual([0, 45, 40, 90]);
    expect(grainWord(45)).toBe('True bias');
    expect(grainWord(30)).toBe('Off grain');
    expect(stretchAt(0)).toBe(2);
    expect(stretchAt(45)).toBe(15);
    expect(stretchAt(30)).toBe(13);
    expect(HOLES.length).toBe(4);
    expect(pairKey(2, 0)).toBe('0-2');
    expect(buttonPattern(['0-2', '1-3'])).toBe('cross');
    expect(buttonPattern(['0-1', '2-3'])).toBe('parallel');
    expect(buttonPattern(['0-3', '1-2'])).toBe('parallel');
    expect(buttonPattern(['0-1', '1-2'])).toBe(null);
    expect(buttonPattern(['0-2'])).toBe(null);
  });
});

describe('18.10 sewing room widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.10');
  });

  it('registers twelve widgets under 18.10 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.10']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name), name).toBeTruthy();
      expect(customElements.get('usa-' + name), name).toBeTruthy();
    }
  });

  it('sewing machine: dials for length and width, a held Sew, and the seam adds up', () => {
    vi.useFakeTimers();
    const m = mount<any>('<mo-sewing-machine length="2.5"></mo-sewing-machine>');
    const [len, wid] = [...m.querySelectorAll('[role="spinbutton"]')] as HTMLElement[];
    expect(len.getAttribute('aria-valuetext')).toBe('2.5 mm');
    const changed = events(m, 'change');
    key(len, 'ArrowUp');
    expect(changed.at(-1)).toEqual({ length: 3, width: 0, kind: 'straight' });
    key(wid, 'End');
    expect(changed.at(-1)).toEqual({ length: 3, width: 7, kind: 'zigzag' });
    expect(m.sew(10)).toBe(10);
    expect(m.seam).toBe(30);
    const sewBtn = q(m, '.usa-sewing-machine-sew');
    pointer(sewBtn, 'pointerdown');
    vi.advanceTimersByTime(450);
    pointer(sewBtn, 'pointerup');
    vi.advanceTimersByTime(500);
    expect(m.stitches).toBe(15);
    expect(m.seam).toBe(45);
    expect(q(m, '.usa-sew-read').textContent).toBe('15 stitches · 4.5 cm · 8.5 per inch');
    const cut = events(m, 'cut');
    press(q(m, '.usa-sewing-machine-cut'));
    expect(cut).toEqual([{ stitches: 15, seam: 45 }]);
    expect(m.stitches).toBe(0);
  });

  it('thread tension: the lock moves with the dial and the fabric decides what is balanced', () => {
    const t = mount<any>('<mo-thread-tension value="4.5"></mo-thread-tension>');
    const dial = q(t, '[role="slider"]');
    expect(dial.getAttribute('aria-valuetext')).toBe('4.5, balanced for medium fabric');
    const changed = events(t, 'change');
    key(dial, 'PageUp');
    key(dial, 'PageUp');
    expect(changed.at(-1)).toEqual({ value: 8.5, lock: 1, word: 'too tight' });
    expect(q(t, '.usa-thread-tension').hasAttribute('data-off')).toBe(true);
    box(dial, 120, 120);
    pointer(dial, 'pointerdown', 60, 0);
    pointer(dial, 'pointerup', 60, 0);
    expect(t.value).toBe(4.5);
    expect(t.word).toBe('balanced');
    const light = mount<any>('<mo-thread-tension value="3.5" fabric="light"></mo-thread-tension>');
    expect(light.lock).toBe(0);
  });

  it('steam iron: dots by temperature, steam from two dots, too hot for the fabric', () => {
    const i = mount<any>('<mo-steam-iron fabric="silk"></mo-steam-iron>');
    const dial = q(i, '[role="slider"]');
    const sw = q(i, '[role="switch"]');
    const changed = events(i, 'change');
    for (let k = 0; k < 11; k++) key(dial, 'ArrowUp');
    expect(i.value).toBe(110);
    expect(i.dots).toBe(1);
    expect(sw.getAttribute('aria-disabled')).toBe('true');
    press(sw);
    expect(i.steam).toBe(false);
    key(dial, 'PageUp');
    expect(changed.at(-1)).toEqual({ temp: 160, dots: 3, steam: false, safe: false });
    expect(q(i, '.usa-steam-iron').hasAttribute('data-unsafe')).toBe(true);
    press(sw);
    expect(i.steam).toBe(true);
    key(dial, 'Home');
    expect(changed.at(-1)).toEqual({ temp: 0, dots: 0, steam: false, safe: true });
  });

  it('bobbin winder: a held Wind fills it and it stops by itself when full', () => {
    vi.useFakeTimers();
    const b = mount<any>('<mo-bobbin-winder weight="30" rate="8"></mo-bobbin-winder>');
    expect(b.capacity).toBe(72);
    const meter = q(b, '[role="meter"]');
    expect(meter.getAttribute('aria-valuemax')).toBe('72');
    expect(b.wind(1000)).toBe(8);
    const full = events(b, 'full');
    const btn = q(b, '.usa-bobbin-winder-wind');
    pointer(btn, 'pointerdown');
    vi.advanceTimersByTime(10_000);
    pointer(btn, 'pointerup');
    expect(full).toEqual([{ metres: 72 }]);
    expect(b.full).toBe(true);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    const input = events(b, 'input');
    b.wind();
    expect(input.length).toBe(0);
    press(q(b, '.usa-bobbin-winder-empty'));
    expect(b.value).toBe(0);
  });

  it('seam gauge: keys step past the snaps; dragging lands on an allowance', () => {
    const g = mount<any>('<mo-seam-gauge value="15"></mo-seam-gauge>');
    const slide = q(g, '[role="slider"]');
    expect(slide.getAttribute('aria-valuetext')).toBe('15 mm, ⅝ in, dressmaking');
    key(slide, 'ArrowUp');
    expect(g.value).toBe(17);
    key(slide, 'ArrowDown');
    expect(g.value).toBe(15);
    key(slide, 'PageUp');
    expect(g.value).toBe(20);
    const changed = events(g, 'change');
    const rule = q(g, '.usa-seam-gauge-rule');
    box(rule, 320, 52);
    pointer(rule, 'pointerdown', 160);
    pointer(rule, 'pointerup', 160);
    expect(changed.at(-1)).toEqual({ mm: 25, inches: '1', use: 'hems' });
  });

  it('size chart: three measurements, the size to cut and what decided it', () => {
    const c = mount<any>('<mo-size-chart></mo-size-chart>');
    expect(c.size).toBe('38');
    expect(c.by).toBe('bust');
    const hip = q(c, '[data-part="hip"]');
    const changed = events(c, 'change');
    key(hip, 'PageUp');
    expect(changed.at(-1)).toEqual({ bust: 88, waist: 70, hip: 99, size: '42', by: 'hip' });
    expect(q(c, '[aria-current="true"]').textContent).toBe('42');
    c.measure('waist', 90);
    expect(c.size).toBe('46');
    expect(q(c, '.usa-sew-read').textContent).toBe('Size 46 · your waist is past the chart; grade up');
  });

  it('fabric bolt: unroll by key or drag; it quotes in 10 cm steps', () => {
    const f = mount<any>('<mo-fabric-bolt value="1" bolt="10" width="140" price="12"></mo-fabric-bolt>');
    expect(f.cost).toBe(12);
    expect(f.area).toBe(1.4);
    const end = q(f, '[role="slider"]');
    const changed = events(f, 'change');
    key(end, 'ArrowRight');
    expect(changed.at(-1)).toEqual({ metres: 1.1, cost: 13.2, area: 1.54 });
    key(end, 'End');
    expect(f.value).toBe(10);
    const tbl = q(f, '.usa-fabric-bolt-table');
    box(tbl, 252, 90);
    pointer(tbl, 'pointerdown', 36 + 200 * 0.25);
    pointer(tbl, 'pointerup', 36 + 200 * 0.25);
    expect(f.value).toBe(2.5);
    expect(q(f, '.usa-sew-read').textContent).toBe('2.5 m × 140 cm · 3.5 m² · €30.00');
  });

  it('embroidery hoop: crosses on the pattern count, off it are mistakes, and it says when it is done', () => {
    const h = mount<any>('<mo-embroidery-hoop></mo-embroidery-hoop>');
    const cells = [...h.querySelectorAll('.usa-embroidery-hoop-cell')] as HTMLButtonElement[];
    expect(cells.length).toBe(64);
    expect(cells.filter((c) => c.tabIndex === 0).map((c) => cells.indexOf(c))).toEqual([9]);
    key(cells[9], 'ArrowRight');
    expect(document.activeElement).toBe(cells[10]);
    const changed = events(h, 'change');
    const complete = events(h, 'complete');
    press(cells[9]);
    expect(changed.at(-1)).toEqual({ done: 1, total: 32, mistakes: 0 });
    h.stitch(0);
    expect(h.mistakes).toBe(1);
    HEART.forEach((p, i) => p && i !== 9 && h.stitch(i));
    expect(complete.length).toBe(0);
    h.stitch(0);
    expect(complete.length).toBe(1);
    expect(h.complete).toBe(true);
    expect(cells[9].getAttribute('aria-pressed')).toBe('true');
  });

  it('knitting counter: rows, the row in the repeat and repeats; undo', () => {
    const k = mount<any>('<mo-knitting-counter repeat="4" value="3"></mo-knitting-counter>');
    const rep = events(k, 'repeat');
    const changed = events(k, 'change');
    press(q(k, '.usa-knitting-counter-add'));
    expect(changed.at(-1)).toEqual({ rows: 4, row: 4, repeats: 1 });
    expect(rep).toEqual([{ repeats: 1 }]);
    k.add();
    expect([k.row, k.repeats]).toEqual([1, 1]);
    press(q(k, '.usa-knitting-counter-undo'));
    expect(k.value).toBe(4);
    const z = mount<any>('<mo-knitting-counter></mo-knitting-counter>');
    expect(q<HTMLButtonElement>(z, '.usa-knitting-counter-undo').disabled).toBe(true);
  });

  it('button gauge: a radio group of lignes; the diameter and the buttonhole', () => {
    const g = mount<any>('<mo-button-gauge value="24"></mo-button-gauge>');
    const holes = [...g.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    expect(holes.length).toBe(9);
    expect([g.mm, g.hole]).toEqual([15.2, 18.2]);
    const changed = events(g, 'change');
    key(holes[4], 'ArrowRight');
    expect(changed.at(-1)).toEqual({ lignes: 28, mm: 17.8, hole: 20.8 });
    expect(document.activeElement).toBe(holes[5]);
    const thin = mount<any>('<mo-button-gauge value="28" thickness="2"></mo-button-gauge>');
    expect(thin.hole).toBe(19.8);
  });

  it('grainline: the piece turns, snaps to the grains and the stretch follows', () => {
    const g = mount<any>('<mo-grainline></mo-grainline>');
    const cloth = q(g, '[role="slider"]');
    const changed = events(g, 'change');
    key(cloth, 'PageUp');
    key(cloth, 'PageUp');
    expect(changed.at(-1)).toEqual({ angle: 30, grain: 'Off grain', stretch: 13 });
    g.value = 44;
    expect([g.value, g.grain, g.stretch]).toEqual([45, 'True bias', 15]);
    key(cloth, 'ArrowRight');
    expect(g.value).toBe(49);
    box(cloth, 170, 170);
    pointer(cloth, 'pointerdown', 170, 85);
    pointer(cloth, 'pointerup', 170, 85);
    expect(g.grain).toBe('Cross grain');
  });

  it('sewing on a button: two pairs of holes make the pattern; a pair that leaves a hole bare is refused', () => {
    const b = mount<any>('<mo-button-sewing></mo-button-sewing>');
    const holes = [...b.querySelectorAll('.usa-button-sewing-hole')] as HTMLButtonElement[];
    const st = events(b, 'stitch');
    press(holes[0]);
    expect(holes[0].getAttribute('aria-pressed')).toBe('true');
    press(holes[2]);
    expect(st).toEqual([{ from: 0, to: 2, count: 1, pattern: null }]);
    expect(b.stitch(0, 1)).toBe(false);
    expect(b.stitch(1, 3)).toBe(true);
    expect(b.pattern).toBe('cross');
    const done = events(b, 'done');
    b.stitch(0, 2);
    b.stitch(2, 0);
    b.stitch(3, 1);
    expect(done.length).toBe(0);
    b.stitch(1, 3);
    expect(done).toEqual([{ pattern: 'cross' }]);
    expect(b.done).toBe(true);
    expect(b.stitch(0, 2)).toBe(false);
    press(q(b, '.usa-button-sewing-reset'));
    expect(b.pattern).toBe(null);
  });

  it('disabled: nothing moves and nothing is said', () => {
    for (const t of TAGS) {
      const el = mount<any>(`<mo-${t} disabled></mo-${t}>`);
      const got: string[] = [];
      for (const type of ['change', 'sew', 'cut', 'input', 'full', 'complete', 'repeat', 'stitch', 'done', 'empty']) el.addEventListener(`usa:${type}`, () => got.push(type));
      for (const b of el.querySelectorAll('button')) press(b);
      for (const f of el.querySelectorAll('[tabindex]')) for (const k of ['ArrowRight', 'ArrowUp', 'Enter', 'End', 'PageUp']) key(f, k);
      el.sew?.(); el.cut?.(); el.wind?.(); el.empty?.(); el.stitch?.(0, 2); el.add?.(); el.undo?.(); el.measure?.('bust', 100);
      expect(got, t).toEqual([]);
      el.remove();
    }
  });

  it('remounts cleanly and leaves nothing behind', () => {
    for (const t of TAGS) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
      const parent = el.parentNode!;
      el.remove();
      expect(el.children.length, t).toBe(0);
      parent.append(el);
      expect(el.querySelectorAll('.usa-sew').length, t).toBe(1);
      el.remove();
    }
  });
});

describe('18.10 sewing room on the 18 feel', () => {
  it('the parts that give off light breathe in light while on screen, and stop off screen', () => {
    installComponentMocks();
    defineWidgets('18.10');
    const GLOW: Record<string, [string, string]> = {
      'sewing-machine': ['<mo-sewing-machine></mo-sewing-machine>', '.usa-sewing-machine-lamp'],
      'steam-iron': ['<mo-steam-iron value="150"></mo-steam-iron>', '.usa-steam-iron-plate'],
    };
    for (const [t, [markup, sel]] of Object.entries(GLOW)) {
      const el = mount<HTMLElement>(markup);
      const part = el.querySelector(sel)!;
      expect(part, t).toBeTruthy();
      fireAll([part, el], true);
      expect(part.getAttribute(REST_FEEL_ATTR), t).toBe('glow');
      expect((part as HTMLElement).style.getPropertyValue('--mo-rest-period'), t).toBe('5500ms');
      fireAll([part, el], false);
      expect(part.hasAttribute(REST_FEEL_ATTR), t).toBe(false);
      el.remove();
    }
  });

  it('the iron only glows while it is hot', () => {
    installComponentMocks();
    defineWidgets('18.10');
    const i = mount<any>('<mo-steam-iron></mo-steam-iron>');
    const plate = i.querySelector('.usa-steam-iron-plate')!;
    fireAll([plate, i], true);
    expect(plate.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    i.value = 120;
    expect(plate.getAttribute(REST_FEEL_ATTR)).toBe('glow');
    i.value = 0;
    expect(plate.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('reduced motion and data-mo-era="17" add nothing', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.10');
    const a = mount<HTMLElement>('<mo-sewing-machine></mo-sewing-machine>');
    const l = a.querySelector('.usa-sewing-machine-lamp')!;
    fireAll([l, a], true);
    expect(l.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    installComponentMocks();
    html.setAttribute('data-mo-era', '17');
    const b = mount<HTMLElement>('<mo-steam-iron value="150"></mo-steam-iron>');
    const p = b.querySelector('.usa-steam-iron-plate')!;
    fireAll([p, b], true);
    expect(p.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    const c = mount<HTMLElement>('<mo-knitting-counter></mo-knitting-counter>');
    pointer(c.querySelector('.usa-knitting-counter-add')!, 'pointerdown');
    expect(c.querySelector(`[${PRESS_FEEL_ATTR}]`)).toBeNull();
  });

  it('buttons, dials and sliders sink while pressed (data-mo-press) and let go on release', () => {
    installComponentMocks();
    defineWidgets('18.10');
    const parts: [string, string, string?][] = [
      ['sewing-machine', '.usa-sewing-machine-sew'], ['thread-tension', '.usa-thread-tension-dial'], ['steam-iron', '.usa-steam-iron-switch', 'value="150"'],
      ['bobbin-winder', '.usa-bobbin-winder-wind'], ['seam-gauge', '.usa-seam-gauge-slide'], ['size-chart', '.usa-size-chart-spin'],
      ['fabric-bolt', '.usa-fabric-bolt-end'], ['embroidery-hoop', '.usa-embroidery-hoop-cell'], ['knitting-counter', '.usa-knitting-counter-add'],
      ['button-gauge', '.usa-button-gauge-hole'], ['grainline', '.usa-grainline-cloth'], ['button-sewing', '.usa-button-sewing-hole'],
    ];
    for (const [t, sel, attrs = ''] of parts) {
      const el = mount<HTMLElement>(`<mo-${t} ${attrs}></mo-${t}>`);
      const p = el.querySelector(sel)!;
      expect(p, t).toBeTruthy();
      pointer(p, 'pointerdown');
      expect(p.hasAttribute(PRESS_FEEL_ATTR), t).toBe(true);
      pointer(p, 'pointerup');
      expect(p.hasAttribute(PRESS_FEEL_ATTR), t).toBe(false);
      el.remove();
    }
  });
});

describe('18.10 sewing room in the catalog, the Store, the demo page and the docs', () => {
  it('lists every part everywhere', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/sewing-room.html');
    const doc = read('docs/sewing-room-18-10.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.10');
      expect(c.entry).toBe('widgets');
      expect(c.inspiration).toBeUndefined();
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<html lang="zh-CN" data-mo-era="18">');
    expect(page.indexOf('use(breathModule);')).toBeGreaterThan(0);
    expect(page.indexOf('use(breathModule);')).toBeLessThan(page.indexOf('getBreath();'));
    expect(page.match(/<output class="log"/g)?.length).toBe(12);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/sewing-room.html');
    expect(read('CHANGELOG.md')).toContain('## [18.10.0]');
    expect(read('docs/MOTION.md')).toContain('Sewing room');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.10')");
  });
});
