import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  POST_BANDS, parseRates, bandOf, scaleAngle, money, SEAL_MS, sealAfter, sealWord, parseDay, addDays, postmarkText, isoDay,
  SORT_CODES, holeOf, parseLetters, gridMove, DIAL, dialStep, parseCode, comboFits, dialAngle, nextStamp, stampsLeft,
  wheelsOf, centsOf, turnWheel, parseStations, tubeMs, TWINE_WRAPS, canTie, twineWord, isSlit, bagFill, kgText,
} from '../src/components/widgets/post-kit-18';
import { REST_FEEL_ATTR } from '../src/components/physics/rest-feel';
import { PRESS_FEEL_ATTR } from '../src/components/physics/press-feel';
import { components as cat } from '../showcase/catalog/post-office.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';

// 18.8 "Post office": twelve counter pieces built on the 18 feel from the start: the press sinks and lands on
// spring.alive, the parts that give off light breathe in light only (family `glow`, ±3 %), nothing moves at rest,
// `data-mo-era="17"` adds nothing and reduced motion keeps everything still.

const TAGS = ['postage-scale', 'wax-seal', 'postmark', 'pigeonholes', 'po-box', 'stamp-sheet', 'franking-meter', 'pneumatic-tube', 'parcel-twine', 'letter-opener', 'mail-bag', 'mail-slot'];
const html = document.documentElement;
const read = (f: string) => readFileSync(f, 'utf8');
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const keyUp = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true }));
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

describe('18.8 post office maths', () => {
  it('postage: bands by weight, your own rates, the needle angle and money', () => {
    expect(bandOf(0)).toBe(0);
    expect(bandOf(20)).toBe(0);
    expect(bandOf(21)).toBe(1);
    expect(bandOf(2000)).toBe(POST_BANDS.length - 1);
    expect(bandOf(2001)).toBe(-1);
    const own = parseRates('100:2, 20 : 1.1, nonsense, 0:5');
    expect(own.map((b) => [b.max, b.price, b.name])).toEqual([[20, 1.1, 'Letter'], [100, 2, 'Large letter']]);
    expect(bandOf(150, own)).toBe(-1);
    expect(scaleAngle(0)).toBe(-120);
    expect(scaleAngle(1000)).toBe(0);
    expect(scaleAngle(9999)).toBe(120);
    expect(money(1.5, '¥')).toBe('¥1.50');
  });
  it('wax seal: sets after its hold time, words for each state', () => {
    expect(SEAL_MS).toBe(1200);
    expect(sealAfter(0, 600)).toBe(0.5);
    expect(sealAfter(0.9, 600)).toBe(1);
    expect(sealAfter(0.2, -50)).toBe(0.2);
    expect(sealWord(0, false, false)).toBe('open');
    expect(sealWord(0.4, false, false)).toBe('setting');
    expect(sealWord(1, true, false)).toBe('sealed');
    expect(sealWord(1, false, true)).toBe('broken');
  });
  it('postmark: dates at noon UTC, days and weeks, the printed text', () => {
    const t = parseDay('2026-12-31');
    expect(isoDay(t)).toBe('2026-12-31');
    expect(isoDay(addDays(t, 1))).toBe('2027-01-01');
    expect(isoDay(addDays(t, -7))).toBe('2026-12-24');
    expect(postmarkText(t)).toBe('31 DEC 2026');
    expect(isoDay(parseDay('2026-02-30'))).toBe('2026-12-22');
    expect(isoDay(parseDay('yesterday', parseDay('2025-01-02')))).toBe('2025-01-02');
  });
  it('pigeonholes: the hole by first letter, I reads as J, grid moves without wrapping', () => {
    expect(SORT_CODES.length).toBe(9);
    expect(holeOf('A12')).toBe(0);
    expect(holeOf('f3')).toBe(5);
    expect(holeOf('I7')).toBe(8);
    expect(holeOf('Z1')).toBe(-1);
    expect(parseLetters('a1, z9, J2,  ')).toEqual(['A1', 'J2']);
    expect(gridMove(0, 'ArrowLeft')).toBe(0);
    expect(gridMove(0, 'ArrowRight')).toBe(1);
    expect(gridMove(2, 'ArrowRight')).toBe(2);
    expect(gridMove(1, 'ArrowDown')).toBe(4);
    expect(gridMove(7, 'ArrowDown')).toBe(7);
    expect(gridMove(4, 'End')).toBe(8);
  });
  it('PO box: a 40-number dial, three-number codes, what still fits', () => {
    expect(DIAL).toBe(40);
    expect(dialStep(39, 1)).toBe(0);
    expect(dialStep(0, -1)).toBe(39);
    expect(parseCode('5-10-35')).toEqual([5, 10, 35]);
    expect(parseCode('5-10')).toEqual([12, 30, 7]);
    expect(parseCode('5-10-40')).toEqual([12, 30, 7]);
    expect(comboFits([12], [12, 30, 7])).toBe(true);
    expect(comboFits([12, 31], [12, 30, 7])).toBe(false);
    expect(dialAngle(10)).toBe(90);
  });
  it('stamps, franking wheels, the tube, twine, the opener and the bag', () => {
    expect(nextStamp([true, true, false])).toBe(1);
    expect(nextStamp([false, false])).toBe(-1);
    expect(stampsLeft([true, false, true])).toBe(2);
    expect(wheelsOf(135)).toEqual([0, 1, 3, 5]);
    expect(wheelsOf(123456)).toEqual([9, 9, 9, 9]);
    expect(centsOf([0, 2, 7, 5])).toBe(275);
    expect(turnWheel([0, 1, 3, 9], 3, 1)).toEqual([0, 1, 3, 0]);
    expect(turnWheel([0, 1, 3, 5], 0, -1)).toEqual([9, 1, 3, 5]);
    expect(parseStations('A')).toEqual(['Counter', 'Sorting', 'Office', 'Vault']);
    expect(parseStations('A, B, , C')).toEqual(['A', 'B', 'C']);
    expect(tubeMs(0, 3)).toBe(1650);
    expect(tubeMs(2, 1)).toBe(950);
    expect(TWINE_WRAPS).toBe(4);
    expect(canTie(3)).toBe(false);
    expect(canTie(4)).toBe(true);
    expect(twineWord(0, false)).toBe('loose');
    expect(twineWord(2, false)).toBe('2 of 4 wraps');
    expect(twineWord(4, true)).toBe('tied');
    expect(isSlit(0.95)).toBe(false);
    expect(isSlit(0.96)).toBe(true);
    expect(bagFill(50, 50, 5)).toBe(0.5);
    expect(bagFill(500, 50, 5)).toBe(1);
    expect(kgText(21, 50)).toBe('1.1 kg');
  });
});

describe('18.8 post office widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.8');
  });

  it('registers twelve widgets under 18.8 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['18.8']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name), name).toBeTruthy();
      expect(customElements.get('usa-' + name), name).toBeTruthy();
    }
  });

  it('postage scale: keys put weight on the pan; the band and price follow; past the last band it says so', () => {
    const s = mount<any>('<mo-postage-scale value="15" max="2000"></mo-postage-scale>');
    const pan = q(s, '.usa-postage-scale-pan');
    expect(pan.getAttribute('role')).toBe('slider');
    expect(pan.getAttribute('aria-valuetext')).toBe('15 g, Letter, €0.85');
    const got = events(s, 'change');
    key(pan, 'ArrowRight');
    expect(got.at(-1)).toEqual({ value: 20, band: 'Letter', price: 0.85 });
    key(pan, 'ArrowRight');
    expect(s.band).toBe('Large letter');
    key(pan, 'ArrowUp', { shiftKey: true });
    expect(s.value).toBe(75);
    key(pan, 'End');
    expect(s.value).toBe(2000);
    expect(s.price).toBe(8.2);
    s.weigh(2500);
    expect(s.value).toBe(2000);
    const own = mount<any>('<mo-postage-scale value="150" rates="20:1, 100:2" currency="¥"></mo-postage-scale>');
    expect(own.band).toBe(null);
    expect(q(own, '.usa-postage-scale-price').textContent).toBe('Too heavy');
    expect(q(own, '.usa-postage-scale').hasAttribute('data-over')).toBe(true);
    key(q(own, '.usa-postage-scale-pan'), 'Home');
    expect(own.price).toBe(1);
    expect(q(own, '.usa-postage-scale-price').textContent).toBe('¥1.00');
  });

  it('wax seal: holding sets the wax, letting go early waits, break and seal again', () => {
    vi.useFakeTimers();
    const w = mount<any>('<mo-wax-seal hold="1000"></mo-wax-seal>');
    const btn = q<HTMLButtonElement>(w, '.usa-wax-seal-press');
    const brk = q<HTMLButtonElement>(w, '.usa-wax-seal-break');
    const sealed = events(w, 'seal');
    expect(brk.disabled).toBe(true);
    pointer(btn, 'pointerdown');
    vi.advanceTimersByTime(400);
    pointer(btn, 'pointerup');
    expect(w.sealed).toBe(false);
    expect(w.progress).toBeGreaterThan(0.3);
    expect(w.progress).toBeLessThan(0.7);
    const at = w.progress;
    vi.advanceTimersByTime(2000);
    expect(w.progress).toBe(at);
    pointer(btn, 'pointerdown');
    vi.advanceTimersByTime(1000);
    pointer(btn, 'pointerup');
    expect(w.sealed).toBe(true);
    expect(sealed.length).toBe(1);
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(q(w, '.usa-wax-seal-desk').getAttribute('aria-label')).toBe('Wax seal: sealed');
    const broke = events(w, 'break');
    press(brk);
    expect(broke.length).toBe(1);
    expect(w.sealed).toBe(false);
    expect(q(w, '.usa-wax-seal').hasAttribute('data-broken')).toBe(true);
    w.seal();
    expect(w.sealed).toBe(true);
    expect(sealed.length).toBe(2);
  });

  it('postmark: the date wheel steps by day and week; cancel inks the ring and counts', () => {
    const p = mount<any>('<mo-postmark value="2026-12-30" town="Leiden"></mo-postmark>');
    const wheel = q(p, '[role="spinbutton"]');
    expect(wheel.textContent).toBe('30 DEC 2026');
    const changed = events(p, 'change');
    key(wheel, 'ArrowUp');
    key(wheel, 'ArrowUp');
    expect(p.value).toBe('2027-01-01');
    expect(changed.at(-1)).toEqual({ value: '2027-01-01' });
    key(wheel, 'PageDown');
    expect(p.value).toBe('2026-12-25');
    const stamps = events(p, 'stamp');
    press(q(p, '.usa-postmark-cancel'));
    p.stamp();
    expect(p.count).toBe(2);
    expect(stamps.at(-1)).toEqual({ value: '2026-12-25', text: 'LEIDEN 25 DEC 2026', count: 2 });
    expect(q(p, '.usa-postmark-ring').textContent).toBe('LEIDEN25 DEC 2026');
    expect(q(p, '.usa-post-card').getAttribute('aria-label')).toBe('Envelope, cancelled 25 DEC 2026');
  });

  it('pigeonholes: arrows move between holes, the right hole takes the letter, the wrong one hands it back', () => {
    const h = mount<any>('<mo-pigeonholes letters="B4, J1"></mo-pigeonholes>');
    const holes = [...h.querySelectorAll('.usa-pigeonholes-hole')] as HTMLButtonElement[];
    expect(holes.length).toBe(9);
    expect(holes.filter((b) => b.tabIndex === 0).length).toBe(1);
    const sorted = events(h, 'sort');
    const done = events(h, 'done');
    key(holes[0], 'ArrowRight');
    expect(holes[1].tabIndex).toBe(0);
    expect(document.activeElement).toBe(holes[1]);
    press(holes[2]);
    expect(sorted.at(-1)).toEqual({ code: 'B4', hole: 'C', correct: false });
    expect(h.left).toEqual(['B4', 'J1']);
    press(holes[1]);
    expect(sorted.at(-1)).toEqual({ code: 'B4', hole: 'B', correct: true });
    expect(h.drop(8)).toBe(true);
    expect(h.counts[1]).toBe(1);
    expect(h.counts[8]).toBe(1);
    expect(done).toEqual([{ sorted: 2 }]);
    expect(holes.every((b) => b.disabled)).toBe(true);
    expect(q(h, '.usa-pigeonholes-letter').getAttribute('aria-label')).toBe('Tray empty');
  });

  it('PO box: dial numbers with keys or by dragging; three right ones open it, a wrong one starts again', () => {
    const b = mount<any>('<mo-po-box code="2-38-5"></mo-po-box>');
    const dial = q(b, '.usa-po-box-dial');
    expect(dial.getAttribute('role')).toBe('slider');
    const fail = events(b, 'fail');
    const open = events(b, 'open');
    key(dial, 'ArrowRight');
    key(dial, 'ArrowRight');
    key(dial, 'Enter');
    key(dial, 'ArrowLeft', { shiftKey: true });
    expect(b.value).toBe(37);
    key(dial, 'Enter');
    expect(fail).toEqual([{ got: [2, 37] }]);
    key(dial, 'Enter');
    expect(fail.length).toBe(2);
    b.value = 2;
    b.enter();
    box(dial, 100, 100);
    // drag to the 38 mark: 342° round from the top
    const a = (342 * Math.PI) / 180;
    pointer(dial, 'pointerdown', 50 + 40 * Math.sin(a), 50 - 40 * Math.cos(a));
    pointer(dial, 'pointerup', 50 + 40 * Math.sin(a), 50 - 40 * Math.cos(a));
    expect(b.value).toBe(38);
    press(q(b, '.usa-po-box-set'));
    b.value = 5;
    b.enter();
    expect(open.length).toBe(1);
    expect(b.open).toBe(true);
    expect(q(b, '.usa-po-box').hasAttribute('data-open')).toBe(true);
    press(q(b, '.usa-po-box-clear'));
    expect(b.open).toBe(false);
  });

  it('stamp sheet: tears from the bottom right, says when it is empty, refills', () => {
    const s = mount<any>('<mo-stamp-sheet rows="2" cols="2" face="1.20"></mo-stamp-sheet>');
    const stamps = [...s.querySelectorAll('.usa-stamp-sheet-stamp')];
    expect(stamps.length).toBe(4);
    expect(stamps[3].hasAttribute('data-next')).toBe(true);
    const torn = events(s, 'tear');
    const empty = events(s, 'empty');
    press(q(s, '.usa-stamp-sheet-tear'));
    expect(stamps[3].hasAttribute('data-gone')).toBe(true);
    expect(stamps[2].hasAttribute('data-next')).toBe(true);
    expect(torn).toEqual([{ left: 3 }]);
    s.tear();
    s.tear();
    s.tear();
    expect(s.tear()).toBe(false);
    expect(empty.length).toBe(1);
    expect(q<HTMLButtonElement>(s, '.usa-stamp-sheet-tear').disabled).toBe(true);
    s.refill();
    expect(s.left).toBe(4);
  });

  it('franking meter: wheels turn on their own and wrap; print runs a strip and counts', () => {
    const m = mount<any>('<mo-franking-meter value="1.39"></mo-franking-meter>');
    const wheels = [...m.querySelectorAll('[role="spinbutton"]')] as HTMLElement[];
    expect(wheels.map((w) => w.textContent)).toEqual(['0', '1', '3', '9']);
    const changed = events(m, 'change');
    wheels[0].focus();
    key(wheels[0], 'ArrowRight');
    expect(document.activeElement).toBe(wheels[1]);
    key(wheels[3], 'ArrowUp');
    expect(m.value).toBe(1.3);
    expect(changed.at(-1)).toEqual({ value: 1.3, cents: 130 });
    const printed = events(m, 'print');
    press(q(m, '.usa-franking-meter-print'));
    expect(printed).toEqual([{ value: 1.3, cents: 130, count: 1 }]);
    expect(q(m, '.usa-franking-meter-strip').textContent).toContain('€1.30');
    m.value = 0;
    expect(q<HTMLButtonElement>(m, '.usa-franking-meter-print').disabled).toBe(true);
  });

  it('pneumatic tube: a radio group of stations; send moves the capsule and it arrives', () => {
    const t = mount<any>('<mo-pneumatic-tube stations="Front, Back, Roof"></mo-pneumatic-tube>');
    const stops = [...t.querySelectorAll('[role="radio"]')] as HTMLButtonElement[];
    expect(stops.length).toBe(3);
    expect(stops[2].getAttribute('aria-checked')).toBe('true');
    const sent = events(t, 'send');
    const arrived = events(t, 'arrive');
    key(stops[2], 'ArrowLeft');
    expect(stops[1].getAttribute('aria-checked')).toBe('true');
    press(q(t, '.usa-pneumatic-tube-send'));
    expect(sent).toEqual([{ from: 'Front', to: 'Back' }]);
    expect(arrived).toEqual([{ at: 1, station: 'Back' }]);
    expect(t.at).toBe(1);
    expect(stops[1].hasAttribute('data-here')).toBe(true);
    expect(t.send(1)).toBe(false);
    expect(t.send(9)).toBe(false);
  });

  it('pneumatic tube without reduced motion takes its time and is busy on the way', () => {
    installComponentMocks();
    vi.useFakeTimers();
    const t = mount<any>('<mo-pneumatic-tube stations="A, B, C, D"></mo-pneumatic-tube>');
    const arrived = events(t, 'arrive');
    expect(t.send(3)).toBe(true);
    expect(t.busy).toBe(true);
    expect(t.send(2)).toBe(false);
    vi.advanceTimersByTime(1600);
    expect(arrived.length).toBe(0);
    vi.advanceTimersByTime(100);
    expect(arrived).toEqual([{ at: 3, station: 'D' }]);
    expect(t.busy).toBe(false);
  });

  it('parcel twine: four wraps, then the knot; untie starts again', () => {
    const p = mount<any>('<mo-parcel-twine></mo-parcel-twine>');
    const wrap = q<HTMLButtonElement>(p, '.usa-parcel-twine-wrap');
    const tie = q<HTMLButtonElement>(p, '.usa-parcel-twine-tie');
    expect(tie.disabled).toBe(true);
    expect(p.tie()).toBe(false);
    const wraps = events(p, 'wrap');
    for (let i = 0; i < 5; i++) press(wrap);
    expect(wraps.map((w) => w.wraps)).toEqual([1, 2, 3, 4]);
    expect(wrap.disabled).toBe(true);
    const tied = events(p, 'tie');
    press(tie);
    expect(tied.length).toBe(1);
    expect(p.tied).toBe(true);
    expect(q(p, '.usa-parcel-twine-box').getAttribute('aria-label')).toBe('Parcel: tied');
    press(q(p, '.usa-parcel-twine-untie'));
    expect(p.wraps).toBe(0);
    expect(p.tied).toBe(false);
  });

  it('letter opener: the blade only cuts forwards and opens the envelope at the far end', () => {
    const o = mount<any>('<mo-letter-opener></mo-letter-opener>');
    const blade = q(o, '.usa-letter-opener-blade');
    expect(blade.getAttribute('role')).toBe('slider');
    const input = events(o, 'input');
    key(blade, 'PageUp');
    key(blade, 'ArrowLeft');
    expect(o.value).toBe(25);
    expect(input.length).toBe(1);
    const env = q(o, '.usa-letter-opener-env');
    box(env, 216, 110);
    const opened = events(o, 'open');
    pointer(env, 'pointerdown', 60);
    pointer(env, 'pointermove', 210);
    pointer(env, 'pointerup', 210);
    expect(o.open).toBe(true);
    expect(opened.length).toBe(1);
    key(blade, 'Home');
    expect(o.value).toBe(100);
    o.reset();
    expect(o.value).toBe(0);
    expect(o.open).toBe(false);
  });

  it('mail bag: letters add up to its limit and it says Full; empty tips it out', () => {
    const b = mount<any>('<mo-mail-bag value="3" weight="500" max="2"></mo-mail-bag>');
    const bag = q(b, '[role="meter"]');
    expect(bag.getAttribute('aria-valuemax')).toBe('4');
    expect(bag.getAttribute('aria-valuetext')).toBe('3 letters, 1.5 kg');
    const full = events(b, 'full');
    expect(b.add(5)).toBe(1);
    expect(full.length).toBe(1);
    expect(b.full).toBe(true);
    expect(q(b, '.usa-mail-bag-add').getAttribute('aria-disabled')).toBe('true');
    expect(b.add(1)).toBe(0);
    const empties = events(b, 'empty');
    press(q(b, '.usa-mail-bag-empty'));
    expect(empties).toEqual([{ was: 4 }]);
    expect(b.value).toBe(0);
  });

  it('a held Add letter counts one for a Space press, not two', () => {
    const b = mount<any>('<mo-mail-bag></mo-mail-bag>');
    const add = q(b, '.usa-mail-bag-add');
    key(add, ' ');
    keyUp(add, ' ');
    add.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
    expect(b.value).toBe(1);
  });

  it('mail slot: the flap posts a letter and counts', () => {
    const s = mount<any>('<mo-mail-slot value="2"></mo-mail-slot>');
    const posted = events(s, 'post');
    press(q(s, '.usa-mail-slot-frame'));
    s.post();
    expect(posted).toEqual([{ value: 3 }, { value: 4 }]);
    expect(q(s, '.usa-mail-slot-count').textContent).toBe('4');
    expect(q(s, '.usa-mail-slot-frame').getAttribute('aria-label')).toBe('Letterbox: post a letter, 4 through');
  });

  it('disabled: nothing moves and nothing is said', () => {
    for (const t of TAGS) {
      const el = mount<any>(`<mo-${t} disabled></mo-${t}>`);
      const got: string[] = [];
      for (const type of ['change', 'input', 'seal', 'stamp', 'sort', 'open', 'tear', 'print', 'send', 'wrap', 'tie', 'full', 'post']) el.addEventListener(`usa:${type}`, () => got.push(type));
      for (const b of el.querySelectorAll('button')) press(b);
      for (const f of el.querySelectorAll('[tabindex]')) for (const k of ['ArrowRight', 'ArrowUp', 'Enter', 'End']) key(f, k);
      el.post?.(); el.tear?.(); el.print?.(); el.wrap?.(); el.add?.(); el.stamp?.(); el.seal?.(); el.weigh?.(30); el.drop?.(0); el.enter?.(); el.send?.(1);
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
      expect(el.querySelectorAll('.usa-post').length, t).toBe(1);
      el.remove();
    }
  });
});

describe('18.8 post office on the 18 feel', () => {
  it('the parts that give off light breathe in light while on screen, and stop off screen', () => {
    installComponentMocks();
    defineWidgets('18.8');
    const GLOW: Record<string, string> = { 'wax-seal': '.usa-wax-seal-flame', 'franking-meter': '.usa-franking-meter-display', 'pneumatic-tube': '.usa-pneumatic-tube-stop[data-here] .usa-pneumatic-tube-lamp' };
    for (const [t, sel] of Object.entries(GLOW)) {
      const el = mount<HTMLElement>(`<mo-${t}></mo-${t}>`);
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

  it('only the lamp of the station that holds the capsule glows', () => {
    installComponentMocks();
    defineWidgets('18.8');
    const t = mount<HTMLElement>('<mo-pneumatic-tube stations="A, B, C" at="1"></mo-pneumatic-tube>');
    const lamps = [...t.querySelectorAll('.usa-pneumatic-tube-lamp')];
    fireAll([...lamps, t], true);
    expect(lamps.map((l) => l.getAttribute(REST_FEEL_ATTR))).toEqual([null, 'glow', null]);
  });

  it('reduced motion and data-mo-era="17" add nothing', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.8');
    const a = mount<HTMLElement>('<mo-franking-meter></mo-franking-meter>');
    const d = a.querySelector('.usa-franking-meter-display')!;
    fireAll([d, a], true);
    expect(d.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    installComponentMocks();
    html.setAttribute('data-mo-era', '17');
    const b = mount<HTMLElement>('<mo-wax-seal></mo-wax-seal>');
    const f = b.querySelector('.usa-wax-seal-flame')!;
    fireAll([f, b], true);
    expect(f.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    pointer(b.querySelector('.usa-wax-seal-press')!, 'pointerdown');
    expect(b.querySelector(`[${PRESS_FEEL_ATTR}]`)).toBeNull();
  });

  it('buttons, the pan and the dial sink while pressed (data-mo-press) and let go on release', () => {
    installComponentMocks();
    defineWidgets('18.8');
    const parts: [string, string][] = [
      ['postage-scale', '.usa-postage-scale-pan'], ['wax-seal', '.usa-wax-seal-press'], ['postmark', '.usa-postmark-cancel'],
      ['pigeonholes', '.usa-pigeonholes-hole'], ['po-box', '.usa-po-box-dial'], ['stamp-sheet', '.usa-stamp-sheet-tear'],
      ['franking-meter', '.usa-franking-meter-print'], ['pneumatic-tube', '.usa-pneumatic-tube-send'], ['parcel-twine', '.usa-parcel-twine-wrap'],
      ['letter-opener', '.usa-letter-opener-reset'], ['mail-bag', '.usa-mail-bag-add'], ['mail-slot', '.usa-mail-slot-frame'],
    ];
    for (const [t, sel] of parts) {
      const el = mount<HTMLElement>(t === 'letter-opener' ? '<mo-letter-opener value="40"></mo-letter-opener>' : `<mo-${t}></mo-${t}>`);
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

describe('18.8 post office in the catalog, the Store, the demo page and the docs', () => {
  it('lists every part everywhere', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/post-office.html');
    const doc = read('docs/post-office-18-8.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.8');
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
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/post-office.html');
    expect(read('CHANGELOG.md')).toContain('## [18.8.0]');
    expect(read('docs/MOTION.md')).toContain('Post office');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.8')");
  });
});
