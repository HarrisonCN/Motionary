import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import * as widgets from '../src/components/widgets';
import {
  noteName, parseNote, noteFreq, isBlack, keyLayout, KEY_ROW, rodBeads, beadTouch, abacusDigits, abacusValue, wheelStep,
  wheelDrag, lockMatch, parseWeights, beamTilt, panSums, parseTeeth, gearRatios, gearRadius, gearPath, gearPhase, bitsOf,
  valueOfBits, bitText, solvedBoard, isSolved, canSlide, slide, arrowTile, shuffleBoard, seeded, tilesHome,
  protractorAngle, snapAngle, angleKind, zipperGap, zipperSettle, hashText, spineLook, spineLean, clockFace,
  parseControl, bubbleAt, isLevel, deviceTilt,
} from '../src/components/widgets/bench-kit-31';
import { components as cat } from '../showcase/catalog/workbench.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['piano-keys', 'abacus', 'combination-lock', 'balance-scale', 'gear-train', 'dip-switch', 'sliding-puzzle', 'protractor', 'zipper', 'bookshelf', 'chess-clock', 'spirit-level'];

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
const keyUp = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true, cancelable: true }));
const pointer = (type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 0, clientY: 0, button: 0, ...init } as MouseEventInit);
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  return e;
};
// a click with no pointer behind it (a screen reader or a script): detail 0
const tap = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
const read = (f: string) => readFileSync(f, 'utf8');
const fakeClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.31 workbench helpers', () => {
  it('piano: note names, parsing, frequencies, black keys and the key layout', () => {
    expect([60, 61, 69, 21, 108, 0].map(noteName)).toEqual(['C4', 'C#4', 'A4', 'A0', 'C8', 'C-1']);
    expect(['C4', 'c#4', 'Bb2', 'A4', 'E-1', 'H3', 'C9', null].map((x) => parseNote(x))).toEqual([60, 61, 46, 69, 4, 60, 120, 60]);
    expect(parseNote('nope', -1)).toBe(-1);
    expect([69, 60, 81, 48, 72].map(noteFreq)).toEqual([440, 261.63, 880, 130.81, 523.25]);
    expect([60, 61, 63, 64, 66, 70, 71].map(isBlack)).toEqual([false, true, true, false, true, true, false]);
    expect(keyLayout(60, 13).map((k) => [k.midi, k.black, k.x])).toEqual([
      [60, false, 0], [61, true, 0.7], [62, false, 1], [63, true, 1.7], [64, false, 2], [65, false, 3], [66, true, 3.7],
      [67, false, 4], [68, true, 4.7], [69, false, 5], [70, true, 5.7], [71, false, 6], [72, false, 7],
    ]);
    // starts on the white key below a black one, and never ends on a black key
    expect(keyLayout(61, 4).map((k) => k.midi)).toEqual([60, 61, 62, 63, 64]);
    expect(keyLayout(60, 2).map((k) => k.midi)).toEqual([60, 61, 62]);
    expect(KEY_ROW.slice(0, 5)).toBe('awsed');
  });

  it('abacus: beads per digit, pushing runs of beads, digits and values', () => {
    expect([0, 3, 5, 7, 9, 12, -2].map(rodBeads)).toEqual([
      { five: false, ones: 0 }, { five: false, ones: 3 }, { five: true, ones: 0 }, { five: true, ones: 2 }, { five: true, ones: 4 }, { five: true, ones: 4 }, { five: false, ones: 0 },
    ]);
    // the heaven bead flips five; an earth bead moves with the beads it pushes
    expect([beadTouch(0, 'heaven'), beadTouch(7, 'heaven'), beadTouch(0, 0), beadTouch(0, 2), beadTouch(3, 0), beadTouch(3, 2), beadTouch(3, 3), beadTouch(8, 1), beadTouch(9, 3)]).toEqual([5, 2, 1, 3, 0, 2, 4, 6, 8]);
    expect([abacusDigits(2026, 5), abacusDigits(123456, 3), abacusDigits(-42, 4)]).toEqual([[0, 2, 0, 2, 6], [9, 9, 9], [0, 0, 4, 2]]);
    expect([abacusValue([0, 2, 0, 2, 6]), abacusValue([9, 9, 12])]).toEqual([2026, 999]);
  });

  it('lock: wheel steps, dragging whole clicks and matching the code', () => {
    expect([wheelStep(9, 1), wheelStep(0, -1), wheelStep(5, 23)]).toEqual([0, 9, 8]);
    expect([wheelDrag(-28, 28), wheelDrag(-40, 28), wheelDrag(20, 28), wheelDrag(0, 28)]).toEqual([
      { steps: 1, rest: 0 }, { steps: 1, rest: 12 }, { steps: -1, rest: 8 }, { steps: 0, rest: 0 },
    ]);
    expect([lockMatch([2, 4, 6, 8], '2468'), lockMatch([2, 4, 6, 8], '24-68'), lockMatch([2, 4, 6, 8], ''), lockMatch([1, 2], '12 3')]).toEqual([true, true, false, false]);
  });

  it('balance: weights, the beam tilt and the pan sums', () => {
    expect(parseWeights('1|2|2.5|x|-3|0|10 g')).toEqual([1, 2, 2.5, 10]);
    expect(parseWeights(null)).toEqual([]);
    expect(parseWeights(Array(15).fill(1).join('|')).length).toBe(12);
    expect([beamTilt(0, 0), beamTilt(5, 5), beamTilt(0, 10), beamTilt(10, 0), beamTilt(7, 5), beamTilt(1, 2, 10)]).toEqual([0, 0, 15.61, -15.61, -5.62, 6.25]);
    expect(panSums([1, 2, 5, 10], [1, 2, 2, 0])).toEqual({ left: 1, right: 7 });
  });

  it('gears: teeth, ratios, radii, the outline and the half-tooth phase', () => {
    expect([parseTeeth('24 12 36'), parseTeeth('24,12|36 48 60 72'), parseTeeth('3 200'), parseTeeth('20')]).toEqual([[24, 12, 36], [24, 12, 36, 48, 60], [24, 12, 36], [24, 12, 36]]);
    expect([gearRatios([24, 12, 36]), gearRatios([24, 12, 36, 18])]).toEqual([[1, -2, 0.67], [1, -2, 0.67, -1.33]]);
    expect([gearRadius(24), gearRadius(12, 4), gearRadius(2)]).toEqual([36, 24, 9]);
    expect([gearPhase(12, 0), gearPhase(12, 1), gearPhase(36, 3)]).toEqual([0, 15, 5]);
    const d = gearPath(12, 18);
    expect(d.startsWith('M14.54,-2.15L20.63,-1.73L20.63,1.73L')).toBe(true);
    // four corners a tooth, twelve teeth, and a round hole
    expect(d.match(/L/g)?.length).toBe(47);
    expect(d.match(/A/g)?.length).toBe(2);
  });

  it('DIP switch: bits, values and the three readings', () => {
    expect(bitsOf(42, 8)).toEqual([false, true, false, true, false, true, false, false]);
    expect(bitsOf(300, 8)).toEqual(Array(8).fill(true));
    expect(valueOfBits([false, true, false, true, false, true])).toBe(42);
    expect([bitText(42, 8), bitText(5, 4), bitText(255, 12)]).toEqual([
      { bin: '0010 1010', hex: '0x2A', dec: '42' }, { bin: '0101', hex: '0x5', dec: '5' }, { bin: '0000 1111 1111', hex: '0x0FF', dec: '255' },
    ]);
  });

  it('puzzle: boards, slides, arrows, a seeded shuffle that can be solved', () => {
    expect(solvedBoard(3)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
    expect([isSolved([1, 2, 3, 4, 5, 6, 7, 8, 0]), isSolved([1, 2, 3, 4, 5, 6, 7, 0, 8])]).toEqual([true, false]);
    const b = [1, 2, 3, 4, 5, 6, 7, 0, 8];
    expect([0, 4, 6, 8, 7].map((i) => canSlide(b, i))).toEqual([false, true, true, true, false]);
    expect([slide(b, 8), slide(b, 0)]).toEqual([[1, 2, 3, 4, 5, 6, 7, 8, 0], b]);
    expect(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'x'].map((k) => arrowTile(b, k))).toEqual([-1, 4, 8, 6, -1]);
    const r = seeded(7);
    expect([r(), r(), r()].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0.011705, 0.061958, 0.976908]);
    const s = shuffleBoard(3, 120, seeded(7));
    expect(s).toEqual([5, 2, 1, 4, 7, 8, 3, 6, 0]);
    expect([tilesHome(s), tilesHome(b)]).toEqual([2, 7]);
    // any shuffle is reachable from solved, so it keeps the solvable parity, and it is never solved itself
    for (let seed = 1; seed <= 30; seed++) {
      const board = shuffleBoard(4, 60, seeded(seed));
      expect(isSolved(board)).toBe(false);
      expect([...board].sort((x, y) => x - y)).toEqual([...solvedBoard(4)].sort((x, y) => x - y));
      let inv = 0;
      const tiles = board.filter(Boolean);
      for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) if (tiles[i] > tiles[j]) inv++;
      const gapRowFromBottom = 4 - Math.floor(board.indexOf(0) / 4);
      expect((inv + gapRowFromBottom) % 2, `seed ${seed}`).toBe(1);
    }
  });

  it('protractor: angles from a point, snapping and kinds', () => {
    expect([protractorAngle(10, 0), protractorAngle(0, -10), protractorAngle(-10, 0), protractorAngle(10, -10), protractorAngle(-5, 5), protractorAngle(5, 5)]).toEqual([0, 90, 180, 45, 180, 0]);
    expect([snapAngle(44.6), snapAngle(44.6, 5), snapAngle(-3), snapAngle(190), snapAngle(47, 15)]).toEqual([45, 45, 0, 180, 45]);
    expect([0, 30, 90, 120, 180, -1].map(angleKind)).toEqual(['zero', 'acute', 'right', 'obtuse', 'straight', 'zero']);
  });

  it('zip: teeth part in a V above the pull, and it settles past the commit point', () => {
    expect([zipperGap(0, 0, 10), zipperGap(0.5, 0, 10), zipperGap(0.5, 3, 10), zipperGap(0.5, 4, 10), zipperGap(0.5, 5, 10), zipperGap(1, 9, 10)]).toEqual([0, 1, 0.38, 0.13, 0, 0.13]);
    expect([zipperSettle(0.9), zipperSettle(0.5), zipperSettle(0.6, 0.6), zipperSettle(2)]).toEqual([1, 0, 1, 1]);
  });

  it('bookshelf: a stable hash, spines from titles and neighbours leaning in', () => {
    expect([hashText(''), hashText('a'), hashText('菜谱')]).toEqual([2166136261, 3826002220, 1559150046]);
    expect(spineLook('Notes')).toEqual({ height: 0.79, width: 37, hue: 253, band: false });
    expect(spineLook('菜谱')).toEqual({ height: 0.92, width: 40, hue: 334, band: true });
    expect([0, 1, 2, 3, 4].map((i) => spineLean(i, 2))).toEqual([0, 4, 0, -4, 0]);
    expect([0, 1].map((i) => spineLean(i, -1))).toEqual([0, 0]);
  });

  it('chess clock: the face and time controls', () => {
    expect([0, 9999, 10000, 59999, 61000, 3600000, 3725000, -5].map(clockFace)).toEqual(['0.0', '9.9', '0:10', '0:59', '1:01', '1:00:00', '1:02:05', '0.0']);
    expect(['5+3', '90s', '3', '1.5', '2m+1', 'x', null, '0'].map(parseControl)).toEqual([
      { base: 300000, inc: 3000 }, { base: 90000, inc: 0 }, { base: 180000, inc: 0 }, { base: 90000, inc: 0 }, { base: 120000, inc: 1000 },
      { base: 300000, inc: 0 }, { base: 300000, inc: 0 }, { base: 1000, inc: 0 },
    ]);
  });

  it('spirit level: the bubble, level and the device tilt', () => {
    expect([0, 5, -5, 10, -20, 3].map((a) => bubbleAt(a))).toEqual([0, -0.5, 0.5, -1, 1, -0.3]);
    expect(bubbleAt(3, 6)).toBe(-0.5);
    expect([isLevel(0.5), isLevel(0.6), isLevel(-0.4), isLevel(1, 1)]).toEqual([true, false, true, true]);
    expect([deviceTilt(10, 20, 0), deviceTilt(10, 20, 90), deviceTilt(10, 20, 180), deviceTilt(10, 20, 270), deviceTilt(10, 20, -90), deviceTilt(10, 120, 0)]).toEqual([20, -10, -20, 10, 10, 90]);
  });

  it('exports the helpers from the widgets entry, renaming the three that were taken', () => {
    const w = widgets as Record<string, unknown>;
    expect(w.puzzleSolved).toBe(isSolved);
    expect(w.slideTile).toBe(slide);
    expect(w.benchSeeded).toBe(seeded);
    for (const name of ['keyLayout', 'noteFreq', 'beadTouch', 'wheelDrag', 'beamTilt', 'gearPath', 'bitText', 'shuffleBoard', 'protractorAngle', 'zipperGap', 'spineLook', 'clockFace', 'parseControl', 'deviceTilt'])
      expect(typeof w[name], name).toBe('function');
  });
});

describe('17.31 workbench', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.31');
  });

  it('registers twelve widgets under 17.31 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.31']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/workbench.html');
    const doc = read('docs/workbench-17-31.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.31');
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
    expect(page.match(/<output class="log"/g)?.length).toBe(12);
    expect(read('showcase/index.html')).toContain('./workbench.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'workbench');
    expect((COLLECTIONS as any[])[6]).toBe(tab);
    expect(tab.page).toBe('./workbench.html');
    expect(tab.since).toBe('17.31');
    expect(tab.items.length).toBe(8);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/workbench.html');
    expect(read('CHANGELOG.md')).toContain('## [17.31.0]');
    expect(read('CHANGELOG.md')).toContain('17.31 workbench');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-piano-keys');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.31')");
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

  it('piano-keys plays from letters, Enter, a finger sliding across, a script and an assistive click', () => {
    fakeClock();
    const el = mount<any>('<mo-piano-keys from="C4" keys="5" label="Keys"></mo-piano-keys>');
    const notes = events(el, 'note');
    const ups = events(el, 'release');
    const root = el.querySelector('.usa-piano') as HTMLElement;
    const keys = [...el.querySelectorAll('button.usa-piano-key')] as HTMLButtonElement[];
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Keys');
    expect(keys.map((k) => k.getAttribute('aria-label'))).toEqual(['C4', 'C♯4', 'D4', 'D♯4', 'E4']);
    expect(keys.map((k) => k.classList.contains('usa-piano-black'))).toEqual([false, true, false, true, false]);
    expect(keys.map((k) => k.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    expect(keys.every((k) => k.getAttribute('aria-pressed') === 'false')).toBe(true);
    // the letter row is a piano: a chord of two keys, held then let go
    key(keys[0], 'a');
    key(keys[0], 'w');
    expect(notes).toEqual([{ note: 'C4', midi: 60, freq: 261.63 }, { note: 'C#4', midi: 61, freq: 277.18 }]);
    expect(el.held).toEqual(['C4', 'C#4']);
    expect(keys[0].getAttribute('aria-pressed')).toBe('true');
    key(keys[0], 'a', { repeat: true });
    expect(notes.length).toBe(2);
    keyUp(keys[0], 'a');
    keyUp(keys[0], 'w');
    expect(ups).toEqual([{ note: 'C4', midi: 60 }, { note: 'C#4', midi: 61 }]);
    expect(el.held).toEqual([]);
    // a letter past the last key does nothing
    key(keys[0], 'f');
    expect(notes.length).toBe(2);
    // arrows move the one tab stop; Enter holds the focused key
    keys[0].focus();
    key(keys[0], 'ArrowRight');
    key(keys[1], 'ArrowRight');
    expect(document.activeElement).toBe(keys[2]);
    expect(keys.map((k) => k.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    key(keys[2], 'Enter');
    expect(notes.at(-1)).toEqual({ note: 'D4', midi: 62, freq: 293.66 });
    keyUp(keys[2], 'Enter');
    expect(ups.at(-1)).toEqual({ note: 'D4', midi: 62 });
    key(keys[2], 'End');
    expect(document.activeElement).toBe(keys[4]);
    // a click straight after a key is the key's own click, not a second note
    tap(keys[4]);
    expect(notes.length).toBe(3);
    // a finger slides from C to C#: the first is let go as the next goes down
    keys[0].dispatchEvent(pointer('pointerdown'));
    keys[1].dispatchEvent(pointer('pointermove'));
    keys[1].dispatchEvent(pointer('pointerup'));
    expect(notes.slice(-2).map((n) => n.note)).toEqual(['C4', 'C#4']);
    expect(ups.slice(-2).map((n) => n.note)).toEqual(['C4', 'C#4']);
    // a script plays a note for a while
    el.play('E4', 100);
    expect(notes.at(-1).note).toBe('E4');
    expect(el.held).toEqual(['E4']);
    vi.advanceTimersByTime(100);
    expect(ups.at(-1)).toEqual({ note: 'E4', midi: 64 });
    el.play('Q9');
    expect(notes.at(-1).note).toBe('E4');
    // an assistive click, with no key of ours before it, plays the key briefly
    vi.advanceTimersByTime(700);
    tap(keys[3]);
    expect(notes.at(-1).note).toBe('D#4');
    vi.advanceTimersByTime(300);
    expect(ups.at(-1).note).toBe('D#4');
    const off = mount<any>('<mo-piano-keys disabled></mo-piano-keys>');
    const offNotes = events(off, 'note');
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    expect(off.querySelectorAll('button').length).toBe(13);
    key(off.querySelector('button')!, 'a');
    off.play('C4');
    expect(offNotes).toEqual([]);
  });

  it('abacus counts by beads, keys and a script, and clears', () => {
    const el = mount<any>('<mo-abacus rods="4" value="2026" label="Count" clear-label="Wipe"></mo-abacus>');
    const changes = events(el, 'change');
    const clears = events(el, 'clear');
    const rods = [...el.querySelectorAll('.usa-abacus-rod')] as HTMLElement[];
    const out = el.querySelector('output.usa-abacus-read')!;
    expect(el.querySelector('.usa-abacus')!.getAttribute('aria-label')).toBe('Count');
    expect(rods.map((r) => r.getAttribute('role'))).toEqual(['slider', 'slider', 'slider', 'slider']);
    expect(rods.map((r) => r.getAttribute('aria-label'))).toEqual(['Count 1,000s', 'Count 100s', 'Count 10s', 'Count 1s']);
    expect(rods.map((r) => r.getAttribute('aria-valuenow'))).toEqual(['2', '0', '2', '6']);
    expect(rods.map((r) => r.tabIndex)).toEqual([-1, -1, -1, 0]);
    expect(out.textContent).toBe('2,026');
    expect(out.getAttribute('aria-live')).toBe('polite');
    expect(el.value).toBe(2026);
    // 6 is the five and one bead: touching the five takes it away
    const beads = (r: number) => [...rods[r].querySelectorAll('.usa-abacus-bead')] as HTMLElement[];
    expect(beads(3).map((b) => b.hasAttribute('data-on'))).toEqual([true, true, false, false, false]);
    beads(3)[0].click();
    expect(changes).toEqual([{ value: 2021, digits: [2, 0, 2, 1] }]);
    expect(beads(3).map((b) => b.hasAttribute('data-on'))).toEqual([false, true, false, false, false]);
    // the third earth bead pushes the two above it up with it
    beads(1)[3].click();
    expect(el.value).toBe(2321);
    expect(rods.map((r) => r.tabIndex)).toEqual([-1, 0, -1, -1]);
    // keys on the thousands rod
    key(rods[0], 'ArrowUp');
    expect(el.value).toBe(3321);
    key(rods[0], '7');
    expect(el.value).toBe(7321);
    key(rods[0], 'End');
    expect(el.value).toBe(9321);
    key(rods[0], 'PageDown');
    expect(el.value).toBe(4321);
    key(rods[0], 'Home');
    expect(el.value).toBe(321);
    expect(out.textContent).toBe('321');
    rods[0].focus();
    key(rods[0], 'ArrowRight');
    expect(document.activeElement).toBe(rods[1]);
    el.value = 99999;
    expect(el.value).toBe(9999);
    key(rods[1], 'Escape');
    expect(el.value).toBe(0);
    expect(clears.length).toBe(1);
    // clearing an empty frame changes nothing
    (el.querySelector('button.usa-bench-pill') as HTMLButtonElement).click();
    expect(clears.length).toBe(1);
    expect((el.querySelector('button.usa-bench-pill') as HTMLButtonElement).textContent).toBe('Wipe');
    const off = mount<any>('<mo-abacus disabled value="5"></mo-abacus>');
    (off.querySelector('.usa-abacus-bead') as HTMLElement).click();
    expect(off.value).toBe(5);
    expect(off.querySelectorAll('.usa-abacus-rod').length).toBe(5);
  });

  it('combination-lock turns by keys, digits, the mouse wheel and a drag, and opens at its code', () => {
    const el = mount<any>('<mo-combination-lock wheels="3" value="128" code="130" label="Safe"></mo-combination-lock>');
    const changes = events(el, 'change');
    const unlocks = events(el, 'unlock');
    const locks = events(el, 'lock');
    const root = el.querySelector('.usa-lock') as HTMLElement;
    const wheels = [...el.querySelectorAll('.usa-lock-wheel')] as HTMLElement[];
    const shackle = el.querySelector('button.usa-lock-shackle') as HTMLButtonElement;
    expect(root.getAttribute('aria-label')).toBe('Safe');
    expect(wheels.map((w) => w.getAttribute('role'))).toEqual(['spinbutton', 'spinbutton', 'spinbutton']);
    expect(wheels.map((w) => w.getAttribute('aria-valuenow'))).toEqual(['1', '2', '8']);
    expect(el.value).toBe('128');
    expect(el.open).toBe(false);
    expect(shackle.disabled).toBe(true);
    expect(shackle.getAttribute('aria-label')).toBe('Safe: locked');
    key(wheels[2], 'ArrowUp');
    key(wheels[2], 'ArrowUp');
    expect(changes.map((c) => c.value)).toEqual(['129', '120']);
    key(wheels[1], 'ArrowUp');
    expect(unlocks).toEqual([{ value: '130' }]);
    expect(el.open).toBe(true);
    expect(root.hasAttribute('data-open')).toBe(true);
    expect(shackle.disabled).toBe(false);
    expect(shackle.getAttribute('aria-label')).toBe('Safe: open, press to lock');
    expect(el.querySelector('.usa-bench-sr')!.textContent).toBe('Unlocked');
    // pressing the shackle shut turns the first wheel off the code
    shackle.click();
    expect(locks).toEqual([{ value: '230' }]);
    expect(el.value).toBe('230');
    expect(el.open).toBe(false);
    // a digit sets the wheel and moves on to the next
    wheels[0].focus();
    key(wheels[0], '1');
    expect(unlocks.at(-1)).toEqual({ value: '130' });
    expect(document.activeElement).toBe(wheels[1]);
    // the mouse wheel turns the wheel under it
    wheels[2].dispatchEvent(new WheelEvent('wheel', { deltaY: -40, bubbles: true, cancelable: true }));
    expect(el.value).toBe('131');
    expect(locks.at(-1)).toEqual({ value: '131' });
    // dragging up two cells turns it on two clicks
    wheels[0].dispatchEvent(pointer('pointerdown', { clientY: 100 }));
    wheels[0].dispatchEvent(pointer('pointermove', { clientY: 72 }));
    wheels[0].dispatchEvent(pointer('pointermove', { clientY: 44 }));
    wheels[0].dispatchEvent(pointer('pointerup', { clientY: 44 }));
    expect(el.value).toBe('331');
    expect(wheels[0].getAttribute('aria-valuenow')).toBe('3');
    key(wheels[0], 'End');
    expect(document.activeElement).toBe(wheels[2]);
    el.value = '1-3-0';
    expect(el.open).toBe(true);
    el.lock();
    expect(el.value).toBe('230');
    // without a code it never opens
    const plain = mount<any>('<mo-combination-lock value="0000"></mo-combination-lock>');
    const plainOpen = events(plain, 'unlock');
    key(plain.querySelector('.usa-lock-wheel')!, 'ArrowDown');
    expect(plain.value).toBe('9000');
    expect(plainOpen).toEqual([]);
    expect(plain.querySelectorAll('.usa-lock-wheel').length).toBe(4);
  });

  it('balance-scale tips toward the heavier pan and finds the mystery weight', () => {
    const el = mount<any>('<mo-balance-scale weights="1|2|5" mystery="3" unit="kg" label="Scale"></mo-balance-scale>');
    const changes = events(el, 'change');
    const balances = events(el, 'balance');
    const root = el.querySelector('.usa-balance') as HTMLElement;
    const chips = [...el.querySelectorAll('button.usa-balance-weight')] as HTMLButtonElement[];
    const out = el.querySelector('output.usa-balance-read')!;
    const box = el.querySelector('.usa-balance-box')!;
    const tray = el.querySelector('.usa-balance-tray')!;
    const [leftPan, rightPan] = [...el.querySelectorAll('.usa-balance-pan')];
    expect(root.getAttribute('aria-label')).toBe('Scale');
    expect(chips.map((c) => c.getAttribute('aria-label'))).toEqual(['1 kg, in the tray', '2 kg, in the tray', '5 kg, in the tray']);
    expect(box.textContent).toBe('?');
    expect(out.textContent).toBe('? + 0 kg > 0 kg');
    expect(root.style.getPropertyValue('--tilt')).toBe(`${beamTilt(3, 0)}deg`);
    expect([el.left, el.right]).toEqual([3, 0]);
    // a tap moves a weight tray → left → right
    chips[0].click();
    expect(changes).toEqual([{ left: 4, right: 0, tilt: beamTilt(4, 0), balanced: false }]);
    expect(chips[0].parentElement).toBe(leftPan);
    expect(chips[0].getAttribute('aria-label')).toBe('1 kg, on the left pan');
    chips[0].click();
    expect(changes.at(-1)).toEqual({ left: 3, right: 1, tilt: beamTilt(3, 1), balanced: false });
    expect(chips[0].parentElement).toBe(rightPan);
    // the arrow keys put a weight on a pan: 1 + 2 on the right balances the box
    key(chips[1], 'ArrowRight');
    expect(balances).toEqual([{ left: 3, right: 3 }]);
    expect(el.balanced).toBe(true);
    expect(box.textContent).toBe('3');
    expect(box.hasAttribute('data-found')).toBe(true);
    expect(root.hasAttribute('data-level')).toBe(true);
    expect(out.textContent).toBe('3 kg = 3 kg');
    expect(root.style.getPropertyValue('--tilt')).toBe('0deg');
    key(chips[1], 'ArrowDown');
    expect(chips[1].parentElement).toBe(tray);
    expect(el.balanced).toBe(false);
    el.place(2, 'right');
    expect(el.right).toBe(6);
    el.place(9, 'left');
    el.place(1, 'nowhere');
    expect(changes.length).toBe(5);
    el.reset();
    expect([el.left, el.right]).toEqual([3, 0]);
    expect(chips.every((c) => c.parentElement === tray)).toBe(true);
    // a second balance only counts after it was off level
    el.place(0, 'right');
    el.place(1, 'right');
    expect(balances.length).toBe(2);
    const plain = mount<any>('<mo-balance-scale></mo-balance-scale>');
    expect(plain.querySelectorAll('button.usa-balance-weight').length).toBe(5);
    expect(plain.querySelector('.usa-balance-box')).toBeNull();
  });

  it('gear-train turns every gear by its ratio from keys, a script and the crank', () => {
    const el = mount<any>('<mo-gear-train teeth="20 10 40" label="Drive"></mo-gear-train>');
    const turns = events(el, 'turn');
    const changes = events(el, 'change');
    const knob = el.querySelector('.usa-gears-knob') as HTMLElement;
    const gears = [...el.querySelectorAll('g.usa-gear')];
    expect(knob.getAttribute('role')).toBe('slider');
    expect(knob.getAttribute('aria-label')).toBe('Drive');
    expect(knob.getAttribute('aria-valuenow')).toBe('0');
    expect(gears.length).toBe(3);
    expect(el.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.ratios).toEqual([1, -2, 0.5]);
    expect([...el.querySelectorAll('.usa-gears-read span')].map((s) => s.textContent)).toEqual(['20T · ↻ ×1', '10T · ↺ ×2', '40T · ↻ ×0.5']);
    // the second gear starts half a tooth round so the teeth mesh
    expect(gears[1].getAttribute('transform')).toBe('rotate(18.00)');
    key(knob, 'ArrowRight');
    expect(changes).toEqual([{ angle: 15, turns: 0.04 }]);
    expect(gears.map((g) => g.getAttribute('transform'))).toEqual(['rotate(15.00)', 'rotate(-12.00)', 'rotate(7.50)']);
    key(knob, 'PageUp');
    expect(el.angle).toBe(105);
    key(knob, 'Home');
    expect(changes.at(-1)).toEqual({ angle: 0, turns: 0 });
    el.turn(720);
    expect(changes.at(-1)).toEqual({ angle: 720, turns: 2 });
    expect(knob.getAttribute('aria-valuetext')).toBe('0°, 2 turns; last gear 1 turns the same way');
    // the crank follows the pointer round the driver's centre (jsdom puts it at 0, 0); no coasting under reduced motion
    knob.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 0 }));
    knob.dispatchEvent(pointer('pointermove', { clientX: 0, clientY: 100 }));
    expect(turns.at(-1)).toEqual({ angle: 810, turns: 2.25 });
    knob.dispatchEvent(pointer('pointerup', { clientX: 0, clientY: 100 }));
    expect(changes.at(-1)).toEqual({ angle: 810, turns: 2.25 });
    expect(knob.getAttribute('aria-valuenow')).toBe('90');
    const off = mount<any>('<mo-gear-train disabled></mo-gear-train>');
    off.turn(90);
    expect(off.angle).toBe(0);
    expect(off.querySelector('.usa-gears-knob')!.getAttribute('aria-disabled')).toBe('true');
    expect(off.ratios).toEqual([1, -2, 0.67]);
  });

  it('dip-switch flips by tap, keys, a stroke and a script, and reads in three bases', () => {
    const el = mount<any>('<mo-dip-switch bits="8" value="42" label="Address" on-label="AN"></mo-dip-switch>');
    const changes = events(el, 'change');
    const sws = [...el.querySelectorAll('button.usa-dip-sw')] as HTMLButtonElement[];
    const text = () => ['bin', 'hex', 'dec'].map((c) => el.querySelector(`.usa-dip-${c}`)!.textContent);
    expect(el.querySelector('.usa-dip')!.getAttribute('aria-label')).toBe('Address');
    expect(el.querySelector('.usa-dip-on')!.textContent).toBe('AN');
    expect(sws.map((s) => s.getAttribute('role'))).toEqual(Array(8).fill('switch'));
    expect(sws.map((s) => s.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false', 'true', 'false', 'true', 'false', 'false']);
    expect(sws[3].getAttribute('aria-label')).toBe('4 (8)');
    expect(text()).toEqual(['0010 1010', '0x2A', '42']);
    tap(sws[0]);
    expect(changes).toEqual([{ value: 43, bits: [true, true, false, true, false, true, false, false] }]);
    expect(text()).toEqual(['0010 1011', '0x2B', '43']);
    key(sws[0], 'ArrowDown');
    expect(el.value).toBe(42);
    key(sws[7], 'ArrowUp');
    expect(el.value).toBe(170);
    // a stroke along the bank sets each switch it crosses the way the first one went
    sws[4].dispatchEvent(pointer('pointerdown'));
    sws[5].dispatchEvent(pointer('pointermove'));
    sws[6].dispatchEvent(pointer('pointermove'));
    sws[6].dispatchEvent(pointer('pointerup'));
    expect(el.bits.slice(4, 7)).toEqual([true, true, true]);
    expect(el.value).toBe(250);
    // the click that ends a pointer press does not flip it back
    sws[4].dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(el.value).toBe(250);
    sws[0].focus();
    key(sws[0], 'End');
    expect(document.activeElement).toBe(sws[7]);
    el.flip(1);
    expect(el.value).toBe(248);
    el.value = 0;
    expect(text()).toEqual(['0000 0000', '0x00', '0']);
    const four = mount<any>('<mo-dip-switch bits="4" value="99"></mo-dip-switch>');
    expect(four.value).toBe(15);
    const off = mount<any>('<mo-dip-switch disabled></mo-dip-switch>');
    off.flip(0);
    expect(off.value).toBe(0);
  });

  it('sliding-puzzle starts on the seeded board, moves by tap and arrows, and is solved', () => {
    const el = mount<any>('<mo-sliding-puzzle size="3" seed="7" label="Tiles" shuffle-label="Mix"></mo-sliding-puzzle>');
    const moves = events(el, 'move');
    const solves = events(el, 'solve');
    const shuffles = events(el, 'shuffle');
    const grid = el.querySelector('.usa-puzzle-grid') as HTMLElement;
    const tile = (v: number) => el.querySelector(`[data-tile="${v}"]`) as HTMLButtonElement;
    expect(grid.getAttribute('role')).toBe('group');
    expect(grid.getAttribute('aria-label')).toBe('Tiles');
    expect(el.querySelectorAll('button.usa-puzzle-tile').length).toBe(8);
    expect(el.board).toEqual([5, 2, 1, 4, 7, 8, 3, 6, 0]);
    expect(el.querySelector('.usa-puzzle-count')!.textContent).toBe('0 moves · 2/8 home');
    expect(tile(6).getAttribute('aria-label')).toBe('6, row 3, column 2, can move');
    expect(tile(5).getAttribute('aria-label')).toBe('5, row 1, column 1');
    expect(tile(2).hasAttribute('data-home')).toBe(true);
    // one tile in the tab order: one that can move
    expect([...el.querySelectorAll('button.usa-puzzle-tile')].filter((t) => (t as HTMLButtonElement).tabIndex === 0).length).toBe(1);
    tile(6).click();
    expect(moves).toEqual([{ tile: 6, moves: 1, home: 2 }]);
    expect(el.board).toEqual([5, 2, 1, 4, 7, 8, 3, 0, 6]);
    tile(5).click();
    expect(moves.length).toBe(1);
    expect(tile(5).hasAttribute('data-nope')).toBe(true);
    // Left pushes the tile right of the gap into it
    key(grid, 'ArrowLeft');
    expect(moves.at(-1)).toEqual({ tile: 6, moves: 2, home: 2 });
    expect(el.board).toEqual([5, 2, 1, 4, 7, 8, 3, 6, 0]);
    key(grid, 'ArrowUp');
    expect(moves.length).toBe(2);
    expect(el.moves).toBe(2);
    (el.querySelector('button.usa-bench-pill') as HTMLButtonElement).click();
    expect(shuffles.length).toBe(1);
    expect(el.moves).toBe(0);
    expect(el.solved).toBe(false);
    // a solved two-by-two, two moves away and back
    const small = mount<any>('<mo-sliding-puzzle size="2" solved></mo-sliding-puzzle>');
    const smallSolves = events(small, 'solve');
    expect(small.board).toEqual([1, 2, 3, 0]);
    expect(small.solved).toBe(true);
    small.move(3);
    expect(small.solved).toBe(false);
    small.move(3);
    expect(smallSolves).toEqual([{ moves: 2 }]);
    expect(small.querySelector('.usa-puzzle')!.hasAttribute('data-solved')).toBe(true);
    expect(small.querySelector('.usa-puzzle-count')!.textContent).toBe('Solved in 2 moves');
    expect(solves).toEqual([]);
  });

  it('protractor follows keys, the pointer and a script, and names the angle', () => {
    const el = mount<any>('<mo-protractor value="44.6" step="5" label="Tilt"></mo-protractor>');
    const inputs = events(el, 'input');
    const changes = events(el, 'change');
    const handle = el.querySelector('.usa-protractor-handle') as HTMLElement;
    const face = el.querySelector('.usa-protractor-face') as HTMLElement;
    expect(handle.getAttribute('role')).toBe('slider');
    expect(handle.getAttribute('aria-label')).toBe('Tilt');
    expect(handle.getAttribute('aria-valuenow')).toBe('45');
    expect(handle.getAttribute('aria-valuetext')).toBe('45 degrees, acute');
    expect(el.querySelector('.usa-protractor-deg')!.textContent).toBe('45°');
    key(handle, 'ArrowUp');
    expect(changes).toEqual([{ angle: 50, kind: 'acute' }]);
    key(handle, 'ArrowUp', { shiftKey: true });
    expect(el.value).toBe(60);
    key(handle, 'End');
    expect(changes.at(-1)).toEqual({ angle: 180, kind: 'straight' });
    key(handle, 'Home');
    expect(handle.getAttribute('aria-valuetext')).toBe('0 degrees');
    expect(el.querySelector('.usa-protractor')!.getAttribute('data-kind')).toBe('zero');
    key(handle, 'PageUp');
    expect(el.value).toBe(15);
    // jsdom puts the centre of the base line at 0, 0
    face.dispatchEvent(pointer('pointerdown', { clientX: -10, clientY: -10 }));
    expect(inputs.at(-1)).toEqual({ angle: 135, kind: 'obtuse' });
    face.dispatchEvent(pointer('pointermove', { clientX: -10, clientY: 5 }));
    expect(el.value).toBe(180);
    face.dispatchEvent(pointer('pointerup', { clientX: 0, clientY: -10 }));
    expect(changes.at(-1)).toEqual({ angle: 90, kind: 'right' });
    expect(el.querySelector('.usa-protractor-kind')!.textContent).toBe('right');
    el.value = 33;
    expect(el.value).toBe(35);
    expect(changes.at(-1)).toEqual({ angle: 35, kind: 'acute' });
    const off = mount<any>('<mo-protractor disabled></mo-protractor>');
    key(off.querySelector('.usa-protractor-handle')!, 'ArrowUp');
    expect(off.value).toBe(45);
  });

  it('zipper opens by the keys, the pull and a script, and keeps its content inert while closed', () => {
    const el = mount<any>('<mo-zipper teeth="10" label="Pouch"><p>Secret</p></mo-zipper>');
    const inputs = events(el, 'input');
    const opens = events(el, 'open');
    const closes = events(el, 'close');
    const pull = el.querySelector('.usa-zip-pull') as HTMLElement;
    const inside = el.querySelector('.usa-zip-inside') as HTMLElement;
    expect(inside.querySelector('p')!.textContent).toBe('Secret');
    expect(inside.hasAttribute('inert')).toBe(true);
    expect(inside.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelectorAll('.usa-zip-pair').length).toBe(10);
    expect(pull.getAttribute('role')).toBe('slider');
    expect(pull.getAttribute('aria-orientation')).toBe('vertical');
    expect(pull.getAttribute('aria-label')).toBe('Pouch');
    expect(pull.getAttribute('aria-valuetext')).toBe('closed');
    for (let i = 0; i < 10; i++) key(pull, 'ArrowDown');
    expect(inputs.length).toBe(10);
    expect(el.progress).toBe(1);
    expect(opens.length).toBe(1);
    expect(el.opened).toBe(true);
    expect(inside.hasAttribute('inert')).toBe(false);
    expect(inside.hasAttribute('aria-hidden')).toBe(false);
    expect(pull.getAttribute('aria-valuetext')).toBe('open');
    key(pull, 'Enter');
    expect(closes.length).toBe(1);
    expect(el.progress).toBe(0);
    expect(inside.hasAttribute('inert')).toBe(true);
    el.open();
    expect(opens.length).toBe(2);
    // pulled half way up and let go: it zips back shut
    pull.dispatchEvent(pointer('pointerdown', { clientY: 0 }));
    expect(closes.length).toBe(2);
    pull.dispatchEvent(pointer('pointermove', { clientY: -100 }));
    expect(inputs.at(-1)).toEqual({ progress: 0.5 });
    expect(pull.getAttribute('aria-valuetext')).toBe('50% open');
    pull.dispatchEvent(pointer('pointerup', { clientY: -100 }));
    expect(el.progress).toBe(0);
    expect(opens.length).toBe(2);
    // pulled past the commit point: it runs open
    pull.dispatchEvent(pointer('pointerdown', { clientY: 0 }));
    pull.dispatchEvent(pointer('pointermove', { clientY: 180 }));
    pull.dispatchEvent(pointer('pointerup', { clientY: 180 }));
    expect(el.progress).toBe(1);
    expect(opens.length).toBe(3);
    el.close();
    expect(el.opened).toBe(false);
    // unmounted, the content goes back where it was
    const p = el.querySelector('p');
    el.remove();
    expect(p!.parentElement).toBe(el);
    expect(el.querySelector('.usa-zip')).toBeNull();
    const ready = mount<any>('<mo-zipper open><span>Hi</span></mo-zipper>');
    expect(ready.opened).toBe(true);
    expect(ready.querySelector('.usa-zip-inside')!.hasAttribute('inert')).toBe(false);
  });

  it('bookshelf opens one book at a time by tap, keys and a script, and restores its children', () => {
    const el = mount<any>('<mo-bookshelf label="Shelf"><div title="A">Alpha</div><div data-title="B">Beta</div><div>Gamma</div></mo-bookshelf>');
    const opens = events(el, 'open');
    const closes = events(el, 'close');
    const spines = [...el.querySelectorAll('button.usa-shelf-book')] as HTMLButtonElement[];
    const pages = [...el.querySelectorAll(':scope > div:not(.usa-shelf)')] as HTMLElement[];
    expect(el.querySelector('.usa-shelf')!.getAttribute('aria-label')).toBe('Shelf');
    expect(spines.map((s) => s.textContent)).toEqual(['A', 'B', 'Book 3']);
    expect(spines.map((s) => s.getAttribute('aria-expanded'))).toEqual(['false', 'false', 'false']);
    expect(spines[0].style.getPropertyValue('--w')).toBe(`${spineLook('A').width}px`);
    expect(spines[0].style.getPropertyValue('--hue')).toBe(String(spineLook('A').hue));
    expect(pages.every((p) => p.hidden && p.getAttribute('role') === 'region')).toBe(true);
    expect(pages.map((p) => p.getAttribute('aria-labelledby'))).toEqual(spines.map((s) => s.id));
    expect(spines.map((s) => s.getAttribute('aria-controls'))).toEqual(pages.map((p) => p.id));
    // the title moves to the spine, so it does not show as a tooltip over the page
    expect(pages[0].hasAttribute('title')).toBe(false);
    spines[1].click();
    expect(opens).toEqual([{ index: 1, title: 'B' }]);
    expect(el.index).toBe(1);
    expect(pages.map((p) => p.hidden)).toEqual([true, false, true]);
    expect(spines[1].getAttribute('aria-expanded')).toBe('true');
    expect(spines.map((s) => s.style.getPropertyValue('--lean'))).toEqual(['4deg', '0deg', '-4deg']);
    spines[0].click();
    expect(closes).toEqual([{ index: 1, title: 'B' }]);
    expect(opens.at(-1)).toEqual({ index: 0, title: 'A' });
    key(spines[0], 'Escape');
    expect(closes.at(-1)).toEqual({ index: 0, title: 'A' });
    expect(el.index).toBe(-1);
    spines[0].focus();
    key(spines[0], 'End');
    expect(document.activeElement).toBe(spines[2]);
    el.show(2);
    expect(opens.at(-1)).toEqual({ index: 2, title: 'Book 3' });
    spines[2].click();
    expect(el.index).toBe(-1);
    el.show(9);
    expect(el.index).toBe(-1);
    el.remove();
    expect(pages[0].getAttribute('title')).toBe('A');
    expect(pages.map((p) => [p.hidden, p.id, p.getAttribute('role'), p.getAttribute('aria-labelledby'), p.getAttribute('class')])).toEqual([
      [false, '', null, null, null], [false, '', null, null, null], [false, '', null, null, null],
    ]);
    expect(el.querySelector('.usa-shelf')).toBeNull();
    const shown = mount<any>('<mo-bookshelf open="1"><p title="x">1</p><p title="y">2</p></mo-bookshelf>');
    expect(shown.index).toBe(1);
    expect((shown.querySelectorAll('p')[1] as HTMLElement).hidden).toBe(false);
  });

  it('chess-clock hands the move over, adds the increment, pauses, flags and resets', () => {
    fakeClock();
    const el = mount<any>('<mo-chess-clock time="1+2" left-label="W" right-label="B" pause-label="Hold" reset-label="Again" label="Clock"></mo-chess-clock>');
    const switches = events(el, 'switch');
    const pauses = events(el, 'pause');
    const flags = events(el, 'flag');
    const resets = events(el, 'reset');
    const root = el.querySelector('.usa-clock') as HTMLElement;
    const [leftSide, rightSide] = [...el.querySelectorAll('.usa-clock-side')] as HTMLElement[];
    const [leftBtn, rightBtn] = [...el.querySelectorAll('button.usa-clock-plunger')] as HTMLButtonElement[];
    const [pauseBtn, resetBtn] = [...el.querySelectorAll('button.usa-bench-pill')] as HTMLButtonElement[];
    const face = (s: HTMLElement) => s.querySelector('.usa-clock-face')!.textContent;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Clock');
    expect([face(leftSide), face(rightSide)]).toEqual(['1:00', '1:00']);
    expect([pauseBtn.textContent, resetBtn.textContent]).toEqual(['Hold', 'Again']);
    expect(pauseBtn.disabled).toBe(true);
    expect(leftBtn.getAttribute('aria-label')).toBe('W: 1:00');
    expect(el.running).toBe('');
    // black presses first, so white's time runs
    rightBtn.click();
    expect(switches).toEqual([{ running: 'left', left: 60000, right: 60000 }]);
    expect(el.running).toBe('left');
    expect(leftSide.hasAttribute('data-running')).toBe(true);
    expect(leftBtn.getAttribute('aria-label')).toBe('W: 1:00, running, press to end the move');
    expect(el.querySelector('.usa-bench-sr')!.textContent).toBe('W to move, 1:00');
    vi.advanceTimersByTime(5000);
    expect(el.left).toBe(55000);
    expect(face(leftSide)).toBe('0:55');
    // only the side to move can end a move
    rightBtn.click();
    expect(switches.length).toBe(1);
    el.press('left');
    expect(switches.at(-1)).toEqual({ running: 'right', left: 57000, right: 60000 });
    vi.advanceTimersByTime(1000);
    pauseBtn.click();
    expect(pauses).toEqual([{ left: 57000, right: 59000 }]);
    expect(el.running).toBe('');
    vi.advanceTimersByTime(5000);
    expect(el.right).toBe(59000);
    // after a pause either side starts it again, with no increment
    el.press('left');
    expect(switches.at(-1)).toEqual({ running: 'right', left: 57000, right: 59000 });
    vi.advanceTimersByTime(49500);
    expect(face(rightSide)).toBe('9.5');
    expect(rightSide.hasAttribute('data-low')).toBe(true);
    vi.advanceTimersByTime(9500);
    expect(flags).toEqual([{ side: 'right' }]);
    expect(el.right).toBe(0);
    expect(face(rightSide)).toBe('0.0');
    expect(rightSide.hasAttribute('data-flag')).toBe(true);
    expect(el.running).toBe('');
    expect(rightBtn.getAttribute('aria-label')).toBe('B: 0.0, out of time');
    expect(el.querySelector('.usa-bench-sr')!.textContent).toBe('B is out of time');
    el.press('left');
    expect(switches.length).toBe(3);
    resetBtn.click();
    expect(resets.length).toBe(1);
    expect([el.left, el.right]).toEqual([60000, 60000]);
    expect(rightSide.hasAttribute('data-flag')).toBe(false);
    // the timers stop with the element: nothing runs out after it is gone
    el.press('right');
    el.remove();
    vi.advanceTimersByTime(120000);
    expect(flags.length).toBe(1);
    const plain = mount<any>('<mo-chess-clock time="90s"></mo-chess-clock>');
    expect(plain.querySelector('.usa-clock-face')!.textContent).toBe('1:30');
    expect(plain.querySelector('.usa-clock-name')!.textContent).toBe('White');
  });

  it('spirit-level tilts by keys and a script, lights up when level and can follow the motion sensor', () => {
    const el = mount<any>('<mo-spirit-level value="3" label="Level"></mo-spirit-level>');
    const inputs = events(el, 'input');
    const levels = events(el, 'level');
    const root = el.querySelector('.usa-level') as HTMLElement;
    const bar = el.querySelector('.usa-level-bar') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('slider');
    expect(bar.getAttribute('aria-label')).toBe('Level');
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
    expect(bar.getAttribute('aria-valuetext')).toBe('3.0 degrees, right end low');
    expect(root.style.getPropertyValue('--b')).toBe('-0.3');
    expect(el.querySelector('.usa-level-deg')!.textContent).toBe('+3.0°');
    expect(el.level).toBe(false);
    key(bar, 'Home');
    expect(inputs).toEqual([{ angle: 0, level: true }]);
    expect(levels).toEqual([{ angle: 0 }]);
    expect(root.hasAttribute('data-level')).toBe(true);
    expect(el.querySelector('.usa-level-word')!.textContent).toBe('Level');
    key(bar, 'ArrowRight');
    expect(inputs.at(-1)).toEqual({ angle: 0.5, level: true });
    expect(levels.length).toBe(1);
    key(bar, 'ArrowRight');
    expect(el.level).toBe(false);
    key(bar, 'PageDown');
    expect(el.value).toBe(-4);
    expect(bar.getAttribute('aria-valuetext')).toBe('4.0 degrees, left end low');
    key(bar, 'ArrowLeft');
    expect(el.value).toBe(-4.5);
    el.value = 100;
    expect(el.value).toBe(45);
    el.value = 0.2;
    expect(levels).toEqual([{ angle: 0 }, { angle: 0.2 }]);
    // no motion sensor in this browser: no button
    expect(el.querySelector('button')).toBeNull();
    const w = window as any;
    w.DeviceOrientationEvent = class {};
    try {
      const s = mount<any>('<mo-spirit-level value="10" sensor sensor-label="Use the phone"></mo-spirit-level>');
      const sensors = events(s, 'sensor');
      const btn = s.querySelector('button') as HTMLButtonElement;
      expect(btn.textContent).toBe('Use the phone');
      expect(btn.getAttribute('aria-pressed')).toBe('false');
      btn.click();
      expect(sensors).toEqual([{ on: true }]);
      expect(btn.getAttribute('aria-pressed')).toBe('true');
      const tilt = Object.assign(new Event('deviceorientation'), { beta: 5, gamma: -2 });
      window.dispatchEvent(tilt);
      expect(s.value).toBe(-2);
      // while it follows the sensor the keys do nothing
      key(s.querySelector('.usa-level-bar')!, 'Home');
      expect(s.value).toBe(-2);
      btn.click();
      expect(sensors.at(-1)).toEqual({ on: false });
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 5, gamma: 7 }));
      expect(s.value).toBe(-2);
    } finally {
      delete w.DeviceOrientationEvent;
    }
  });
});
