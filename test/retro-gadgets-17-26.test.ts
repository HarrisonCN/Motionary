import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  DIAL_DIGITS, DIAL_STOP, DIAL_GAP, dialHole, dialTravel, dialPick, dialTurn, dialReturn, dialPulses, dialGroups,
  reelRadius, reelSpin, tapeClock, ejectAt, developLook, parseStations, tunerSignal, tunerSnap, nextStation, nixieCells,
  nixieRoll, clockDigits, beatMs, pendulumAngle, weightAt, bpmAt, tempoName, beatIn, labelText, labelFeed, labelCut,
  tapeLength, tapeRetract, tapeMarks,
} from '../src/components/widgets/gadget-kit-26';
import { components as cat } from '../showcase/catalog/retro-gadgets.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['rotary-dial', 'cassette-tape', 'polaroid-print', 'radio-tuner', 'nixie-tube', 'metronome', 'label-maker', 'tape-measure'];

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
const read = (f: string) => readFileSync(f, 'utf8');
// a point on a circle round (0, 0), at a screen angle in degrees (jsdom has no layout, so every box sits at 0, 0)
const at = (deg: number, r = 100) => ({ clientX: Math.cos((deg * Math.PI) / 180) * r, clientY: Math.sin((deg * Math.PI) / 180) * r });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.26 retro gadget helpers', () => {
  it('rotary dial: holes, travel, picking a hole, turning, running back, pulses and grouping', () => {
    expect(DIAL_DIGITS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]);
    expect([DIAL_STOP, DIAL_GAP]).toEqual([60, 35]);
    expect(DIAL_DIGITS.map(dialHole)).toEqual([25, -5, -35, -65, -95, -125, -155, 175, 145, 115]);
    expect([dialTravel(1), dialTravel(5), dialTravel(0)]).toEqual([35, 155, 305]);
    expect([dialPick(25), dialPick(20), dialPick(-5), dialPick(115), dialPick(60), dialPick(-95), dialPick(-35)]).toEqual([1, 1, 2, 0, -1, 5, 3]);
    // adds the small step between the angles, unwraps past ±180°, never turns back past rest or on past the stop
    expect([dialTurn(0, 25, 45, 1), dialTurn(0, 25, 90, 1), dialTurn(10, 30, 20, 1), dialTurn(170, 170, -170, 0), dialTurn(0, 0, -10, 3)]).toEqual([20, 35, 0, 190, 0]);
    expect(dialReturn(0, 100)).toEqual({ turn: 100, done: false });
    expect(dialReturn(100, 100)).toEqual({ turn: 68, done: false });
    expect(dialReturn(400, 100)).toEqual({ turn: 0, done: true });
    expect(dialReturn(100, 100, 0.6)).toEqual({ turn: 40, done: false });
    // a 1 sends one pulse, a 9 nine and a 0 ten
    expect([dialPulses(1, 35), dialPulses(1, 0), dialPulses(9, 0), dialPulses(0, 0), dialPulses(0, 305), dialPulses(5, 60), dialPulses(5, 70)]).toEqual([0, 1, 9, 10, 0, 3, 2]);
    expect([dialGroups(''), dialGroups('112'), dialGroups('1234'), dialGroups('0612345678'), dialGroups('06-12 34')]).toEqual(['', '112', '123 4', '061 234 5678', '061 234']);
  });

  it('cassette: reel sizes, reel spin and the counter', () => {
    expect([reelRadius(0), reelRadius(1), reelRadius(0.5), reelRadius(2), reelRadius(0.5, 10, 20)]).toEqual([12, 30, 22.85, 30, 15.81]);
    // the smaller the reel, the faster it turns
    expect([reelSpin(1000, 20, 40), reelSpin(1000, 30), reelSpin(-5, 20), reelSpin(500, 12)]).toEqual([114.59, 76.39, 0, 95.49]);
    expect([tapeClock(0), tapeClock(59.9), tapeClock(61), tapeClock(3600), tapeClock(-3)]).toEqual(['0:00', '0:59', '1:01', '60:00', '0:00']);
  });

  it('instant print: ejecting in steps and developing from fog', () => {
    expect([ejectAt(0), ejectAt(100), ejectAt(500), ejectAt(1100), ejectAt(5000)]).toEqual([0, 0.11, 0.47, 1, 1]);
    for (let t = 0, prev = 0; t <= 1100; t += 25) {
      const e = ejectAt(t);
      expect(e).toBeGreaterThanOrEqual(prev);
      prev = e;
    }
    expect(developLook(0)).toEqual({ fog: 1, sat: 0.15, bright: 0.55, warm: 0.35 });
    expect(developLook(0.5)).toEqual({ fog: 0, sat: 0.22, bright: 0.98, warm: 0.35 });
    expect(developLook(1)).toEqual({ fog: 0, sat: 1, bright: 1, warm: 0 });
    expect(developLook(2)).toEqual(developLook(1));
  });

  it('radio: stations, signal, snapping and seeking', () => {
    const s = parseStations('101.7 Pop|88.1 Jazz|96.5|bad|93.6 News');
    expect(s).toEqual([{ freq: 88.1, name: 'Jazz' }, { freq: 93.6, name: 'News' }, { freq: 96.5, name: '96.5' }, { freq: 101.7, name: 'Pop' }]);
    expect(parseStations(null)).toEqual([]);
    expect(tunerSignal(96.5, s)).toEqual({ strength: 1, station: 2 });
    expect(tunerSignal(96.4, s)).toEqual({ strength: 0.75, station: 2 });
    expect(tunerSignal(95, s)).toEqual({ strength: 0, station: -1 });
    expect(tunerSignal(93.5, s, 0.2)).toEqual({ strength: 0.5, station: 1 });
    expect([tunerSnap(93.4, s), tunerSnap(93.2, s), tunerSnap(100, s), tunerSnap(100, [])]).toEqual([93.6, 93.2, 100, 100]);
    expect([nextStation(90, s, 1), nextStation(101.7, s, 1), nextStation(90, s, -1), nextStation(88.1, s, -1), nextStation(90, [], 1)]).toEqual([1, 0, 0, 3, -1]);
  });

  it('nixie: cells, rolling through the digits and the clock', () => {
    expect(nixieCells('12:34')).toEqual(['1', '2', ':', '3', '4']);
    expect(nixieCells(3.5)).toEqual(['3', '.', '5']);
    expect(nixieCells('a1')).toEqual([' ', '1']);
    expect(nixieCells(null)).toEqual([]);
    // 3 → 5 goes round once more than the short way: at least six steps
    expect([0, 50, 100, 200, 319, 320].map((t) => nixieRoll(3, 5, t))).toEqual([3, 4, 6, 0, 4, 5]);
    expect([nixieRoll(4, 4, 10), nixieRoll(9, 0, 100), nixieRoll(0, 0, 0)]).toEqual([4, 2, 0]);
    const d = new Date(2026, 0, 1, 13, 5, 9);
    expect([clockDigits(d), clockDigits(d, false), clockDigits(new Date(2026, 0, 1, 0, 5, 9), true, true), clockDigits(d, false, true), clockDigits(new Date(NaN))]).toEqual([
      '13:05:09', '13:05', '12:05:09', '01:05', '00:00:00',
    ]);
  });

  it('metronome: beat length, pendulum, weight, tempo names and bars', () => {
    expect([beatMs(120), beatMs(60), beatMs(0), beatMs(100)]).toEqual([500, 1000, 60000, 600]);
    // an end on every beat, the middle half way between
    expect([pendulumAngle(0, 120), pendulumAngle(250, 120), pendulumAngle(500, 120), pendulumAngle(1000, 120), pendulumAngle(125, 120, 20)]).toEqual([28, 0, -28, 28, 14.14]);
    expect([weightAt(40), weightAt(208), weightAt(124), weightAt(300), weightAt(10)]).toEqual([1, 0, 0.5, 0, 1]);
    expect([bpmAt(0), bpmAt(1), bpmAt(0.5), bpmAt(2)]).toEqual([208, 40, 124, 40]);
    for (let b = 40; b <= 208; b++) expect(bpmAt(weightAt(b))).toBe(b);
    expect([40, 59, 60, 75, 76, 107, 108, 119, 120, 167, 168].map(tempoName)).toEqual([
      'Largo', 'Largo', 'Adagio', 'Adagio', 'Andante', 'Andante', 'Moderato', 'Moderato', 'Allegro', 'Allegro', 'Presto',
    ]);
    expect([beatIn(0), beatIn(1), beatIn(4), beatIn(7, 3), beatIn(5, 0)]).toEqual([
      { beat: 1, accent: true }, { beat: 2, accent: false }, { beat: 1, accent: true }, { beat: 2, accent: false }, { beat: 1, accent: false },
    ]);
  });

  it('label maker: the text, feeding letter by letter and the cut', () => {
    expect([labelText('  Hello   world  '), labelText('abcdef', 3), labelText(null), labelText('😀😀😀', 2)]).toEqual(['Hello world', 'abc', '', '😀😀']);
    expect(labelFeed(0, 5)).toEqual({ shown: 0, press: 0, done: false });
    expect(labelFeed(75, 5)).toEqual({ shown: 0, press: 1, done: false });
    expect(labelFeed(225, 5)).toEqual({ shown: 1, press: 1, done: false });
    expect(labelFeed(750, 5)).toEqual({ shown: 5, press: 0, done: true });
    expect(labelFeed(10, 0)).toEqual({ shown: 0, press: 0, done: true });
    expect(labelCut(0)).toEqual({ y: 0, a: 0, curl: 0, done: false });
    expect(labelCut(260)).toEqual({ y: 15.75, a: -1.37, curl: 0.35, done: false });
    expect(labelCut(520)).toEqual({ y: 18, a: 3, curl: 0, done: true });
    expect(labelCut(9999)).toEqual(labelCut(520));
  });

  it('tape measure: the reading, winding back with a jolt, and the marks', () => {
    expect([tapeLength(100), tapeLength(100, 6, 60, 0), tapeLength(-5), tapeLength(9999), tapeLength(31, 6, 60, 1)]).toEqual([16.5, 16.67, 0, 60, 5]);
    expect(tapeRetract(0, 10)).toEqual({ len: 10, kick: 0, done: false });
    expect(tapeRetract(100, 10)).toEqual({ len: 7.93, kick: 0, done: false });
    expect(tapeRetract(220, 10)).toEqual({ len: 0, kick: -3.2, done: false });
    expect(tapeRetract(1000, 10)).toEqual({ len: 0, kick: 0, done: true });
    expect(tapeRetract(0, 0)).toEqual({ len: 0, kick: 0, done: true });
    // never grows while it winds in
    for (let t = 0, prev = 30; t < 400; t += 10) {
      const r = tapeRetract(t, 30);
      expect(r.len).toBeLessThanOrEqual(prev);
      prev = r.len;
    }
    expect([tapeMarks(40), tapeMarks(25, 10), tapeMarks(1.5, 0.5)]).toEqual([[10, 20, 30, 40], [10, 20], [1]]);
  });
});

describe('17.26 retro gadgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.26');
  });

  it('registers eight widgets under 17.26 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.26']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/retro-gadgets.html');
    const doc = read('docs/retro-gadgets-17-26.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.26');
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
    expect(read('showcase/index.html')).toContain('./retro-gadgets.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'retro-gadgets');
    expect((COLLECTIONS as any[])[9]).toBe(tab);
    expect(tab.page).toBe('./retro-gadgets.html');
    expect(tab.items.length).toBe(8);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/retro-gadgets.html');
    expect(read('CHANGELOG.md')).toContain('17.26 retro gadgets');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-rotary-dial');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.26')");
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

  it('rotary-dial dials by a tap, a key, a script call and a finger wound to the stop', () => {
    const el = mount<any>('<mo-rotary-dial value="06a12" max="40" label="Phone" clear-label="Wipe"></mo-rotary-dial>');
    const dials = events(el, 'dial');
    const erases = events(el, 'erase');
    const clears = events(el, 'clear');
    const root = el.querySelector('.usa-rotary') as HTMLElement;
    const holes = [...el.querySelectorAll('button.usa-rotary-hole')] as HTMLButtonElement[];
    const number = el.querySelector('output.usa-rotary-number')!;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Phone');
    expect(holes.map((h) => h.getAttribute('aria-label'))).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
    expect(holes.map((h) => h.tabIndex)).toEqual([0, -1, -1, -1, -1, -1, -1, -1, -1, -1]);
    expect(number.getAttribute('aria-live')).toBe('polite');
    expect(el.value).toBe('0612');
    expect(number.textContent).toBe('061 2');
    expect(el.dialing).toBe(false);
    // reduced motion: the digit is added at once
    holes[4].click();
    expect(dials).toEqual([{ digit: 5, value: '06125' }]);
    expect(number.textContent).toBe('061 25');
    el.dial(0);
    expect(dials.at(-1)).toEqual({ digit: 0, value: '061250' });
    el.dial(42);
    expect(dials.length).toBe(2);
    key(holes[0], '7');
    expect(dials.at(-1)).toEqual({ digit: 7, value: '0612507' });
    key(holes[0], 'Backspace');
    expect(erases).toEqual([{ value: '061250' }]);
    // arrow keys move the one tab stop round the holes
    holes[0].focus();
    key(holes[0], 'ArrowRight');
    expect(document.activeElement).toBe(holes[1]);
    expect(holes[1].tabIndex).toBe(0);
    expect(holes[0].tabIndex).toBe(-1);
    key(holes[1], 'End');
    expect(document.activeElement).toBe(holes[9]);
    key(holes[9], 'ArrowRight');
    expect(document.activeElement).toBe(holes[0]);
    key(holes[0], 'ArrowUp');
    expect(document.activeElement).toBe(holes[9]);
    // a finger in the hole of the 1, wound round to the stop and let go
    const face = el.querySelector('.usa-rotary-face') as HTMLElement;
    holes[0].dispatchEvent(pointer('pointerdown', at(25)));
    face.dispatchEvent(pointer('pointermove', at(45)));
    face.dispatchEvent(pointer('pointermove', at(70)));
    face.dispatchEvent(pointer('pointerup', at(70)));
    expect(dials.at(-1)).toEqual({ digit: 1, value: '0612501' });
    // the click that ends the drag dials nothing more
    holes[0].click();
    expect(dials.length).toBe(4);
    // wound only part of the way: it runs back with nothing dialled
    holes[2].dispatchEvent(pointer('pointerdown', at(-35)));
    face.dispatchEvent(pointer('pointermove', at(-10)));
    face.dispatchEvent(pointer('pointerup', at(-10)));
    holes[2].click();
    expect(dials.length).toBe(4);
    expect(el.dialing).toBe(false);
    (el.querySelector('button.usa-gadget-pill') as HTMLButtonElement).click();
    expect(clears).toEqual([{ value: '' }]);
    expect(number.textContent).toBe('—');
    key(holes[0], '5');
    key(holes[0], 'Escape');
    expect(clears.length).toBe(2);
    expect(el.value).toBe('');
    // max keeps the number short
    const short = mount<any>('<mo-rotary-dial max="2"></mo-rotary-dial>');
    const shortDials = events(short, 'dial');
    short.dial(1);
    short.dial(2);
    short.dial(3);
    expect(shortDials.map((d) => d.value)).toEqual(['1', '12']);
    expect(short.querySelector('.usa-rotary')!.getAttribute('aria-label')).toBe('Rotary dial');
    const off = mount<any>('<mo-rotary-dial disabled></mo-rotary-dial>');
    const offDials = events(off, 'dial');
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    off.dial(3);
    expect(offDials).toEqual([]);
  });

  it('cassette-tape plays, pauses, ends on time and rewinds on its own clock', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-cassette-tape duration="30" text="Mix" side="B" label="Deck" play-label="Go" rewind-label="Back"></mo-cassette-tape>');
    const plays = events(el, 'play');
    const pauses = events(el, 'pause');
    const ends = events(el, 'end');
    const rewinds = events(el, 'rewind');
    const root = el.querySelector('.usa-tape') as HTMLElement;
    const [back, play] = [...el.querySelectorAll('button.usa-tape-key')] as HTMLButtonElement[];
    const clock = el.querySelector('.usa-tape-time')!;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Deck');
    expect(el.querySelector('.usa-tape-shell')!.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.usa-tape-text')!.textContent).toBe('Mix');
    expect(el.querySelector('.usa-tape-side')!.textContent).toBe('B');
    expect(back.getAttribute('aria-label')).toBe('Back');
    expect(play.getAttribute('aria-label')).toBe('Go');
    expect(play.getAttribute('aria-pressed')).toBe('false');
    expect(clock.textContent).toBe('0:00 / 0:30');
    expect(el.playing).toBe(false);
    play.click();
    expect(plays).toEqual([{ time: 0 }]);
    expect(el.playing).toBe(true);
    expect(play.getAttribute('aria-pressed')).toBe('true');
    vi.advanceTimersByTime(10000);
    expect(el.time).toBe(10);
    play.click();
    expect(pauses).toEqual([{ time: 10 }]);
    expect(el.playing).toBe(false);
    expect(play.getAttribute('aria-pressed')).toBe('false');
    expect(clock.textContent).toBe('0:10 / 0:30');
    vi.advanceTimersByTime(5000);
    expect(el.time).toBe(10);
    el.play();
    expect(plays.at(-1)).toEqual({ time: 10 });
    vi.advanceTimersByTime(19999);
    expect(ends).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(ends).toEqual([{ time: 30 }]);
    expect(el.playing).toBe(false);
    expect(clock.textContent).toBe('0:30 / 0:30');
    // played to the end, play starts it over
    el.play();
    expect(plays.at(-1)).toEqual({ time: 0 });
    vi.advanceTimersByTime(4000);
    // rewinding while it plays pauses it first; under reduced motion it is back at the start at once
    back.click();
    expect(pauses.at(-1)).toEqual({ time: 4 });
    expect(rewinds).toEqual([{}]);
    expect(el.time).toBe(0);
    expect(clock.textContent).toBe('0:00 / 0:30');
    el.pause();
    expect(pauses.length).toBe(2);
    const off = mount<any>('<mo-cassette-tape disabled></mo-cassette-tape>');
    const offPlays = events(off, 'play');
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    off.play();
    expect(offPlays).toEqual([]);
    expect(off.querySelector('.usa-tape-time')!.textContent).toBe('0:00 / 1:30');
  });

  it('cassette-tape drives and follows a media element', () => {
    const audio = document.createElement('audio');
    audio.id = 'snd';
    document.body.append(audio);
    let time = 0;
    let going = false;
    Object.defineProperty(audio, 'currentTime', { get: () => time, set: (v) => (time = v), configurable: true });
    Object.defineProperty(audio, 'duration', { value: 120, configurable: true });
    Object.defineProperty(audio, 'paused', { get: () => !going, configurable: true });
    Object.defineProperty(audio, 'ended', { get: () => false, configurable: true });
    audio.play = vi.fn(() => {
      going = true;
      return Promise.resolve();
    });
    audio.pause = vi.fn(() => {
      going = false;
    });
    const el = mount<any>('<mo-cassette-tape for="snd"></mo-cassette-tape>');
    const plays = events(el, 'play');
    const pauses = events(el, 'pause');
    const ends = events(el, 'end');
    const clock = el.querySelector('.usa-tape-time')!;
    expect(clock.textContent).toBe('0:00 / 2:00');
    time = 42;
    audio.dispatchEvent(new Event('timeupdate'));
    expect(clock.textContent).toBe('0:42 / 2:00');
    el.play();
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(plays).toEqual([{ time: 42 }]);
    time = 50;
    el.pause();
    expect(audio.pause).toHaveBeenCalledTimes(1);
    expect(pauses).toEqual([{ time: 50 }]);
    // played from the page's own controls
    audio.dispatchEvent(new Event('play'));
    expect(plays.length).toBe(2);
    expect(el.playing).toBe(true);
    time = 120;
    audio.dispatchEvent(new Event('ended'));
    expect(ends).toEqual([{ time: 120 }]);
    expect(el.playing).toBe(false);
    el.rewind();
    expect(time).toBe(0);
  });

  it('polaroid-print keeps its picture, snaps, develops at once and resets', () => {
    const el = mount<any>('<mo-polaroid-print caption="Beach" label="Shoot"><b>Sun</b></mo-polaroid-print>');
    const snaps = events(el, 'snap');
    const done = events(el, 'developed');
    const camera = el.querySelector('button.usa-polaroid-camera') as HTMLButtonElement;
    const print = el.querySelector('.usa-polaroid-print') as HTMLElement;
    const photo = el.querySelector('.usa-polaroid-photo') as HTMLElement;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(camera.getAttribute('aria-label')).toBe('Shoot');
    expect(print.hidden).toBe(true);
    expect(photo.querySelector('b')!.textContent).toBe('Sun');
    expect(el.querySelector('.usa-polaroid-caption')!.textContent).toBe('Beach');
    expect(el.developed).toBe(0);
    expect(photo.style.getPropertyValue('--fog')).toBe('1');
    camera.click();
    expect(snaps).toEqual([{}]);
    expect(done).toEqual([{ caption: 'Beach' }]);
    expect(print.hidden).toBe(false);
    expect(el.developed).toBe(1);
    expect(photo.style.getPropertyValue('--fog')).toBe('0');
    expect(photo.style.getPropertyValue('--sat')).toBe('1');
    expect(print.style.getPropertyValue('--out')).toBe('1');
    expect(live.textContent).toBe('Beach');
    el.reset();
    expect(print.hidden).toBe(true);
    expect(el.developed).toBe(0);
    expect(live.textContent).toBe('');
    el.snap();
    expect(snaps.length).toBe(2);
    // moved in the page, it keeps its picture
    el.remove();
    document.body.append(el);
    expect(el.querySelectorAll('.usa-polaroid-photo b').length).toBe(1);
    expect(el.querySelector('.usa-polaroid-photo b')!.textContent).toBe('Sun');
    const off = mount<any>('<mo-polaroid-print disabled></mo-polaroid-print>');
    const offSnaps = events(off, 'snap');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    expect(off.querySelector('button')!.getAttribute('aria-label')).toBe('Take a photo');
    off.snap();
    expect(offSnaps).toEqual([]);
  });

  it('radio-tuner tunes by keys, seeks stations, snaps a drag onto one and takes a value', () => {
    const el = mount<any>('<mo-radio-tuner stations="88.1 Jazz|93.6 News|200 Far" value="93.6" label="Dial"></mo-radio-tuner>');
    const inputs = events(el, 'input');
    const changes = events(el, 'change');
    const tunes = events(el, 'tune');
    const dial = el.querySelector('.usa-radio-dial') as HTMLElement;
    const name = el.querySelector('.usa-radio-name')!;
    expect(dial.getAttribute('role')).toBe('slider');
    expect(dial.getAttribute('aria-label')).toBe('Dial');
    expect(dial.tabIndex).toBe(0);
    expect([dial.getAttribute('aria-valuemin'), dial.getAttribute('aria-valuemax')]).toEqual(['87.5', '108']);
    // stations off the scale are left out
    expect(el.querySelectorAll('.usa-radio-mark').length).toBe(2);
    expect(dial.getAttribute('aria-valuenow')).toBe('93.6');
    expect(dial.getAttribute('aria-valuetext')).toBe('93.6 MHz, News');
    expect(el.value).toBe(93.6);
    expect(el.station).toBe('News');
    expect(name.textContent).toBe('News');
    expect(el.querySelector('.usa-radio-freq')!.textContent).toBe('93.6 MHz');
    expect(el.querySelectorAll('.usa-radio-bars i[data-on]').length).toBe(5);
    key(dial, 'ArrowRight');
    expect(changes).toEqual([{ value: 93.7, station: null }]);
    expect(dial.getAttribute('aria-valuetext')).toBe('93.7 MHz');
    expect(el.station).toBe(null);
    expect(tunes).toEqual([]);
    key(dial, 'ArrowLeft');
    expect(changes.at(-1)).toEqual({ value: 93.6, station: 'News' });
    expect(tunes).toEqual([{ value: 93.6, station: 'News' }]);
    // Page Up: the next station up, round to the first
    key(dial, 'PageUp');
    expect(tunes.at(-1)).toEqual({ value: 88.1, station: 'Jazz' });
    key(dial, 'PageDown');
    expect(tunes.at(-1)).toEqual({ value: 93.6, station: 'News' });
    key(dial, 'ArrowRight', { shiftKey: true });
    expect(changes.at(-1)).toEqual({ value: 94.6, station: null });
    key(dial, 'Home');
    expect(el.value).toBe(87.5);
    key(dial, 'End');
    expect(el.value).toBe(108);
    // a drag: 10 px a MHz on a 205 px dial
    dial.getBoundingClientRect = () => ({ left: 0, top: 0, right: 205, bottom: 40, width: 205, height: 40, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const n = changes.length;
    dial.dispatchEvent(pointer('pointerdown', { clientX: 59 }));
    expect(inputs.at(-1)).toEqual({ value: 93.4 });
    dial.dispatchEvent(pointer('pointermove', { clientX: 60 }));
    expect(inputs.at(-1)).toEqual({ value: 93.5 });
    // let go 0.1 MHz off a station: it settles on it
    dial.dispatchEvent(pointer('pointerup', { clientX: 60 }));
    expect(changes.length).toBe(n + 1);
    expect(changes.at(-1)).toEqual({ value: 93.6, station: 'News' });
    expect(tunes.at(-1)).toEqual({ value: 93.6, station: 'News' });
    // far from any station it stays where it was left
    dial.dispatchEvent(pointer('pointerdown', { clientX: 10 }));
    dial.dispatchEvent(pointer('pointerup', { clientX: 10 }));
    expect(changes.at(-1)).toEqual({ value: 88.5, station: null });
    el.value = 88.1;
    expect(tunes.at(-1)).toEqual({ value: 88.1, station: 'Jazz' });
    expect(el.station).toBe('Jazz');
    el.value = Number('x');
    expect(el.value).toBe(88.1);
    el.seek(-1);
    expect(el.value).toBe(93.6);
    const off = mount<any>('<mo-radio-tuner disabled></mo-radio-tuner>');
    const offChanges = events(off, 'change');
    const offDial = off.querySelector('.usa-radio-dial') as HTMLElement;
    expect(offDial.tabIndex).toBe(-1);
    expect(offDial.getAttribute('aria-disabled')).toBe('true');
    expect(off.value).toBe(87.5);
    expect(off.querySelector('.usa-radio-name')!.textContent).toBe('—');
    key(offDial, 'ArrowRight');
    expect(offChanges).toEqual([]);
  });

  it('nixie-tube lights its digits, rolls a new value on the same tubes and names it', () => {
    const el = mount<any>('<mo-nixie-tube value="12:5a" label="Score"></mo-nixie-tube>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-nixie') as HTMLElement;
    expect(root.getAttribute('role')).toBe('img');
    expect(root.getAttribute('aria-label')).toBe('Score 12:5a');
    expect(el.querySelectorAll('.usa-nixie-tube').length).toBe(4);
    expect(el.querySelectorAll('.usa-nixie-sep i').length).toBe(2);
    expect(el.querySelector('.usa-nixie-tube')!.querySelectorAll('.usa-nixie-digit').length).toBe(10);
    expect([...el.querySelectorAll('.usa-nixie-digit[data-on]')].map((d) => d.textContent)).toEqual(['1', '2', '5']);
    expect(el.value).toBe('12:5a');
    // the same layout: the tubes stay and only the lit digits change
    const first = el.querySelector('.usa-nixie-tube');
    el.setAttribute('value', '34:56');
    expect(changes).toEqual([{ value: '34:56' }]);
    expect(el.querySelector('.usa-nixie-tube')).toBe(first);
    expect([...el.querySelectorAll('.usa-nixie-digit[data-on]')].map((d) => d.textContent)).toEqual(['3', '4', '5', '6']);
    expect(root.getAttribute('aria-label')).toBe('Score 34:56');
    el.value = '7.5';
    expect(changes.at(-1)).toEqual({ value: '7.5' });
    expect(el.querySelectorAll('.usa-nixie-tube').length).toBe(2);
    expect(el.querySelector('.usa-nixie-sep')!.hasAttribute('data-dot')).toBe(true);
    el.value = '7.5';
    expect(changes.length).toBe(2);
    const plain = mount<any>('<mo-nixie-tube></mo-nixie-tube>');
    expect(plain.value).toBe('');
    expect(plain.querySelectorAll('.usa-nixie-tube').length).toBe(0);
    plain.value = 9;
    expect(plain.value).toBe('9');
  });

  it('nixie-tube clock shows the time and ticks on the turn of each second', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 9, 5, 7, 500));
    const el = mount<any>('<mo-nixie-tube clock label="Now"></mo-nixie-tube>');
    const changes = events(el, 'change');
    expect(el.value).toBe('09:05:07');
    expect(el.querySelector('.usa-nixie')!.getAttribute('aria-label')).toBe('Now 09:05:07');
    vi.advanceTimersByTime(600);
    expect(changes).toEqual([{ value: '09:05:08' }]);
    vi.advanceTimersByTime(1000);
    expect(el.value).toBe('09:05:09');
    const short = mount<any>('<mo-nixie-tube clock hide-seconds hour12></mo-nixie-tube>');
    expect(short.value).toBe('09:05');
    el.remove();
    const n = changes.length;
    vi.advanceTimersByTime(5000);
    expect(changes.length).toBe(n);
  });

  it('metronome keeps time, accents each bar, changes tempo by keys, a drag and a script call, and stops', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-metronome bpm="120" beats="3" sound label="Speed" start-label="Go" stop-label="Halt"></mo-metronome>');
    const beats = events(el, 'beat');
    const starts = events(el, 'start');
    const stops = events(el, 'stop');
    const changes = events(el, 'change');
    const weight = el.querySelector('.usa-metro-weight') as HTMLElement;
    const btn = el.querySelector('button.usa-gadget-pill') as HTMLButtonElement;
    const dots = [...el.querySelectorAll('.usa-metro-beats i')];
    expect(weight.getAttribute('role')).toBe('slider');
    expect(weight.getAttribute('aria-orientation')).toBe('vertical');
    expect(weight.getAttribute('aria-label')).toBe('Speed');
    expect(weight.getAttribute('aria-valuenow')).toBe('120');
    expect(weight.getAttribute('aria-valuetext')).toBe('120 BPM, Allegro');
    expect(weight.style.getPropertyValue('--pos')).toBe(String(weightAt(120)));
    expect(dots.length).toBe(3);
    expect(dots[0].hasAttribute('data-accent')).toBe(true);
    expect(btn.textContent).toBe('Go');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.usa-metro-name')!.textContent).toBe('Allegro');
    btn.click();
    expect(starts).toEqual([{ bpm: 120 }]);
    expect(beats).toEqual([{ beat: 1, accent: true, count: 0 }]);
    expect(el.running).toBe(true);
    expect(btn.textContent).toBe('Halt');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(dots[0].hasAttribute('data-on')).toBe(true);
    vi.advanceTimersByTime(499);
    expect(beats.length).toBe(1);
    vi.advanceTimersByTime(1);
    expect(beats.at(-1)).toEqual({ beat: 2, accent: false, count: 1 });
    vi.advanceTimersByTime(1000);
    expect(beats.slice(-2)).toEqual([{ beat: 3, accent: false, count: 2 }, { beat: 1, accent: true, count: 3 }]);
    // a new tempo counts on from the beat that just fell
    el.bpm = 60;
    expect(changes).toEqual([{ bpm: 60 }]);
    expect(weight.getAttribute('aria-valuetext')).toBe('60 BPM, Adagio');
    vi.advanceTimersByTime(999);
    expect(beats.length).toBe(4);
    vi.advanceTimersByTime(1);
    expect(beats.at(-1)).toEqual({ beat: 2, accent: false, count: 4 });
    btn.click();
    expect(stops).toEqual([{ count: 5 }]);
    expect(el.running).toBe(false);
    expect(btn.textContent).toBe('Go');
    expect(dots.some((d) => d.hasAttribute('data-on'))).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(beats.length).toBe(5);
    key(weight, 'ArrowUp');
    expect(changes.at(-1)).toEqual({ bpm: 61 });
    key(weight, 'PageDown');
    expect(changes.at(-1)).toEqual({ bpm: 51 });
    key(weight, 'Home');
    expect(el.bpm).toBe(40);
    expect(weight.getAttribute('aria-valuetext')).toBe('40 BPM, Largo');
    key(weight, 'End');
    expect(el.bpm).toBe(208);
    // the weight slides down the rod to speed up (jsdom: a 93.6 px run)
    el.bpm = 124;
    weight.dispatchEvent(pointer('pointerdown', { clientY: 100 }));
    weight.dispatchEvent(pointer('pointermove', { clientY: 146.8 }));
    weight.dispatchEvent(pointer('pointerup', { clientY: 146.8 }));
    expect(el.bpm).toBe(208);
    weight.dispatchEvent(pointer('pointerdown', { clientY: 100 }));
    weight.dispatchEvent(pointer('pointermove', { clientY: 6.4 }));
    weight.dispatchEvent(pointer('pointerup', { clientY: 6.4 }));
    expect(el.bpm).toBe(40);
    el.toggle();
    expect(el.running).toBe(true);
    el.toggle();
    expect(el.running).toBe(false);
    const wide = mount<any>('<mo-metronome bpm="500" beats="20"></mo-metronome>');
    expect(wide.bpm).toBe(208);
    expect(wide.querySelectorAll('.usa-metro-beats i').length).toBe(12);
    const off = mount<any>('<mo-metronome disabled></mo-metronome>');
    const offStarts = events(off, 'start');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    expect((off.querySelector('.usa-metro-weight') as HTMLElement).tabIndex).toBe(-1);
    off.start();
    expect(offStarts).toEqual([]);
  });

  it('label-maker prints a cleaned-up label by the button, Enter and a script call', () => {
    const el = mount<any>('<mo-label-maker max="5" label="Text" print-label="Go" placeholder="Type"></mo-label-maker>');
    const prints = events(el, 'print');
    const cuts = events(el, 'cut');
    const input = el.querySelector('input.usa-labeler-input') as HTMLInputElement;
    const btn = el.querySelector('button.usa-gadget-pill') as HTMLButtonElement;
    const tape = el.querySelector('.usa-labeler-tape') as HTMLElement;
    const live = el.querySelector('[aria-live="polite"]')!;
    expect(input.maxLength).toBe(5);
    expect(input.getAttribute('aria-label')).toBe('Text');
    expect(input.placeholder).toBe('Type');
    expect(btn.textContent).toBe('Go');
    expect(tape.getAttribute('role')).toBe('img');
    // an empty strip is not announced
    expect(tape.getAttribute('aria-hidden')).toBe('true');
    expect(tape.hasAttribute('aria-label')).toBe(false);
    input.value = '  hi   there ';
    btn.click();
    expect(prints).toEqual([{ text: 'hi th' }]);
    expect(cuts).toEqual([{ text: 'hi th' }]);
    expect(tape.getAttribute('aria-label')).toBe('hi th');
    expect(tape.hasAttribute('aria-hidden')).toBe(false);
    const chars = [...tape.querySelectorAll('.usa-labeler-ch')];
    expect(chars.length).toBe(5);
    expect(chars.every((c) => c.hasAttribute('data-on'))).toBe(true);
    expect(live.textContent).toBe('hi th');
    expect(el.text).toBe('hi th');
    expect(el.printing).toBe(false);
    input.value = 'ok';
    key(input, 'Enter');
    expect(prints.at(-1)).toEqual({ text: 'ok' });
    el.print('Box');
    expect(input.value).toBe('Box');
    expect(cuts.at(-1)).toEqual({ text: 'Box' });
    input.value = '   ';
    btn.click();
    expect(prints.length).toBe(3);
    // a starting text is there already printed, without events
    const ready = mount<any>('<mo-label-maker text="  A   B "></mo-label-maker>');
    const readyTape = ready.querySelector('.usa-labeler-tape') as HTMLElement;
    expect(readyTape.getAttribute('aria-label')).toBe('A B');
    expect(readyTape.querySelectorAll('.usa-labeler-ch[data-on]').length).toBe(3);
    expect(ready.text).toBe('A B');
    expect((ready.querySelector('input') as HTMLInputElement).value).toBe('A B');
    const off = mount<any>('<mo-label-maker disabled text="X"></mo-label-maker>');
    const offPrints = events(off, 'print');
    expect((off.querySelector('input') as HTMLInputElement).disabled).toBe(true);
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    off.print('Y');
    expect(offPrints).toEqual([]);
  });

  it('tape-measure pulls out by keys and a drag, winds back unless locked, and takes a length', () => {
    const el = mount<any>('<mo-tape-measure max="30" unit="in" label="Len" lock-label="Hold"></mo-tape-measure>');
    const inputs = events(el, 'input');
    const changes = events(el, 'change');
    const locks = events(el, 'lock');
    const retracts = events(el, 'retract');
    const hook = el.querySelector('.usa-measure-hook') as HTMLElement;
    const lockBtn = el.querySelector('button.usa-measure-lock') as HTMLButtonElement;
    const readout = el.querySelector('.usa-measure-read')!;
    const track = el.querySelector('.usa-measure-track') as HTMLElement;
    expect(hook.getAttribute('role')).toBe('slider');
    expect(hook.getAttribute('aria-label')).toBe('Len');
    expect([hook.getAttribute('aria-valuemin'), hook.getAttribute('aria-valuemax'), hook.getAttribute('aria-valuenow')]).toEqual(['0', '30', '0']);
    expect(hook.getAttribute('aria-valuetext')).toBe('0.0 in');
    expect(readout.textContent).toBe('0.0 in');
    expect(lockBtn.textContent).toBe('Hold');
    expect(lockBtn.getAttribute('aria-pressed')).toBe('false');
    expect([...el.querySelectorAll('.usa-measure-num')].map((n) => n.textContent)).toEqual(['10', '20', '30']);
    // a blade pulled by the keyboard stays out
    key(hook, 'ArrowRight');
    expect(changes).toEqual([{ length: 0.5 }]);
    expect(locks).toEqual([{ locked: true, length: 0.5 }]);
    expect(lockBtn.getAttribute('aria-pressed')).toBe('true');
    expect(el.locked).toBe(true);
    key(hook, 'ArrowRight', { shiftKey: true });
    expect(changes.at(-1)).toEqual({ length: 5.5 });
    expect(locks.length).toBe(1);
    key(hook, 'End');
    expect(el.length).toBe(30);
    key(hook, 'PageDown');
    expect(el.length).toBe(20);
    expect(hook.getAttribute('aria-valuetext')).toBe('20.0 in');
    // Escape lets go: under reduced motion it is in at once
    key(hook, 'Escape');
    expect(locks.at(-1)).toEqual({ locked: false, length: 20 });
    expect(retracts).toEqual([{ from: 20 }]);
    expect(el.length).toBe(0);
    expect(el.locked).toBe(false);
    expect(readout.textContent).toBe('0.0 in');
    // a pull by pointer (6 px a unit) winds back in when let go
    track.dispatchEvent(pointer('pointerdown', { clientX: 0 }));
    track.dispatchEvent(pointer('pointermove', { clientX: 60 }));
    expect(inputs).toEqual([{ length: 10 }]);
    expect(readout.textContent).toBe('10.0 in');
    track.dispatchEvent(pointer('pointerup', { clientX: 60 }));
    expect(changes.at(-1)).toEqual({ length: 10 });
    expect(retracts.at(-1)).toEqual({ from: 10 });
    expect(el.length).toBe(0);
    // locked first, the next pull stays out
    lockBtn.click();
    expect(locks.at(-1)).toEqual({ locked: true, length: 0 });
    track.dispatchEvent(pointer('pointerdown', { clientX: 0 }));
    track.dispatchEvent(pointer('pointermove', { clientX: 400 }));
    track.dispatchEvent(pointer('pointerup', { clientX: 400 }));
    expect(el.length).toBe(30);
    expect(retracts.length).toBe(2);
    lockBtn.click();
    expect(locks.at(-1)).toEqual({ locked: false, length: 30 });
    expect(retracts.at(-1)).toEqual({ from: 30 });
    el.length = 7;
    expect(changes.at(-1)).toEqual({ length: 7 });
    expect(el.locked).toBe(true);
    el.retract();
    expect(retracts.at(-1)).toEqual({ from: 7 });
    el.retract();
    expect(retracts.length).toBe(4);
    // a starting value is rounded to the step and locked out
    const preset = mount<any>('<mo-tape-measure value="12.3"></mo-tape-measure>');
    expect(preset.length).toBe(12.5);
    expect(preset.locked).toBe(true);
    expect(preset.querySelector('.usa-measure-read')!.textContent).toBe('12.5 cm');
    const off = mount<any>('<mo-tape-measure disabled></mo-tape-measure>');
    const offChanges = events(off, 'change');
    const offHook = off.querySelector('.usa-measure-hook') as HTMLElement;
    expect(offHook.tabIndex).toBe(-1);
    expect(offHook.getAttribute('aria-disabled')).toBe('true');
    expect((off.querySelector('button') as HTMLButtonElement).disabled).toBe(true);
    key(offHook, 'ArrowRight');
    expect(offChanges).toEqual([]);
  });
});
