import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import * as widgets from '../src/components/widgets';
import {
  calcInit, calcStep, calcRun, calcKey, calcFormat, ticketLabel, queueAhead, scoreDigits, parseScorePoints, scoreLead,
  stopwatchFace, lapMarks, parseFloors, nextStop, parseItems, vendCheck, changeCoins, money, parseTimes, lightPhase,
  thermoAngle, thermoValue, thermoDrift, thermoMode, tempIn, tttWinner, tttTurn, tttBest, pegEncode, pegDecode, pegLine,
  PAD_KEYS, padKey, drumVoice, parsePads, pinsEncode, pinsDecode, stepMs, pinsAt,
} from '../src/components/widgets/machine-kit-32';
import { components as cat } from '../showcase/catalog/everyday-machines.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = ['calculator', 'ticket-dispenser', 'scoreboard', 'stopwatch', 'elevator-panel', 'vending-machine', 'traffic-light', 'thermostat', 'tic-tac-toe', 'peg-board', 'drum-pad', 'music-box'];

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
// a click with no pointer behind it (Enter or Space on a button, a screen reader or a script): detail 0
const tap = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
// a click that follows a real press: detail 1
const press = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
const box = (el: Element, w: number, h: number) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: w, bottom: h, width: w, height: h, x: 0, y: 0, toJSON: () => ({}) } as DOMRect);
const read = (f: string) => readFileSync(f, 'utf8');
const fakeClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('17.32 everyday machine helpers', () => {
  it('calculator: left to right, repeated equals, errors, keys and formatting', () => {
    const show = (keys: string) => calcRun(keys).display;
    expect(['12+7=', '2+3*4=', '2+3×4=', '10÷4=', '1÷0=', '5×=', '5×==', '.1+.2=', '9-3==', '50%', '123⌫⌫', '5±', '3+=', '7='].map(show)).toEqual([
      '19', '20', '20', '2.5', 'Error', '25', '125', '0.3', '3', '0.5', '1', '-5', '6', '7',
    ]);
    // at most 12 digits, and exponent form past them
    expect(show('1234567890123')).toBe('123456789012');
    expect(show('999999999999+1=')).toBe('1e12');
    // an error holds until C or a digit
    const err = calcRun('1÷0=');
    expect(err.error).toBe(true);
    expect(calcStep(err, '+')).toBe(err);
    expect(calcStep(err, '4').display).toBe('4');
    expect(calcStep(err, 'C')).toEqual(calcInit());
    // pressing a key never changes the state it was given
    const s = calcRun('12+');
    const copy = JSON.parse(JSON.stringify(s));
    calcStep(s, '3');
    expect(s).toEqual(copy);
    expect([0.1 + 0.2, 1e12, 1 / 3, -0, 2e-10, Infinity, 123456789012.5].map(calcFormat)).toEqual(['0.3', '1e12', '0.333333333333', '0', '2e-10', 'Error', '123456789013']);
    expect(['*', '/', 'Enter', 'Escape', 'Backspace', '⌫', '%', ',', 'a', 'x', 'F9'].map(calcKey)).toEqual(['×', '÷', '=', 'C', '⌫', '⌫', '%', '.', null, '×', '±']);
  });

  it('ticket dispenser: padded labels that wrap, and the queue ahead', () => {
    expect([ticketLabel(7, 'A', 3), ticketLabel(999, '', 3), ticketLabel(1000, '', 3), ticketLabel(12, '', 1), ticketLabel(100, '', 2)]).toEqual(['A007', '999', '001', '3', '01']);
    expect(queueAhead(24, 20, 2)).toEqual({ ahead: 3, minutes: 6 });
    expect(queueAhead(21, 20, 3)).toEqual({ ahead: 0, minutes: 0 });
    expect(queueAhead(5, 9)).toEqual({ ahead: 0, minutes: 0 });
  });

  it('scoreboard: digits, point buttons and the lead', () => {
    expect([scoreDigits(7, 2), scoreDigits(123, 2), scoreDigits(-3, 2), scoreDigits(5, 9)]).toEqual([['0', '7'], ['1', '2', '3'], ['0', '0'], ['0', '0', '0', '5']]);
    expect([parseScorePoints('1 2 3'), parseScorePoints('3,3,1, 0 100 2 6 7'), parseScorePoints(''), parseScorePoints('x')]).toEqual([[1, 2, 3], [3, 1, 2, 6], [1], [1]]);
    expect([scoreLead(3, 2), scoreLead(1, 4), scoreLead(2, 2)]).toEqual(['home', 'away', 'tie']);
  });

  it('stopwatch: the face and the fastest and slowest laps', () => {
    expect([0, 999, 61234, 3600000 + 62340, -5, 59999].map(stopwatchFace)).toEqual(['0:00.00', '0:00.99', '1:01.23', '1:01:02.34', '0:00.00', '0:59.99']);
    expect([lapMarks([3, 1, 2]), lapMarks([5]), lapMarks([2, 2, 4])]).toEqual([{ best: 1, worst: 0 }, { best: -1, worst: -1 }, { best: 0, worst: 2 }]);
  });

  it('elevator: floors and the next stop by the look rule', () => {
    expect([parseFloors('B1 1 2 3'), parseFloors('G'), parseFloors('1,1,2,LOBBY')]).toEqual([['B1', '1', '2', '3'], ['1', '2', '3', '4', '5'], ['1', '2', 'LOB']]);
    // keeps going up while there are calls above, then turns round
    expect(nextStop(2, 1, [4, 0])).toEqual({ floor: 4, dir: 1 });
    expect(nextStop(2, -1, [4, 0])).toEqual({ floor: 0, dir: -1 });
    expect(nextStop(2, 1, [0])).toEqual({ floor: 0, dir: -1 });
    expect(nextStop(2, -1, [5])).toEqual({ floor: 5, dir: 1 });
    // an idle car goes to the nearest call, upward on a tie
    expect(nextStop(2, 0, [4, 0])).toEqual({ floor: 4, dir: 1 });
    expect(nextStop(2, 0, [3, 1])).toEqual({ floor: 3, dir: 1 });
    expect(nextStop(2, 0, [5, 1])).toEqual({ floor: 1, dir: -1 });
    expect(nextStop(2, 1, [2])).toEqual({ floor: 2, dir: 1 });
    expect(nextStop(2, 0, [])).toBeNull();
  });

  it('vending machine: slots, the check, change in cents and money', () => {
    expect(parseItems('Water:1.5|Cola:2:0|Juice:2.5|Gum:0.5:7', 3)).toEqual([
      { code: 'A1', name: 'Water', price: 1.5, stock: 3 },
      { code: 'A2', name: 'Cola', price: 2, stock: 0 },
      { code: 'A3', name: 'Juice', price: 2.5, stock: 3 },
      { code: 'B1', name: 'Gum', price: 0.5, stock: 7 },
    ]);
    expect(parseItems('a:1|b:1|c:1|d:1|e:1', 2).map((i) => i.code)).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
    expect([vendCheck(2, { price: 1.5, stock: 1 }), vendCheck(1, { price: 1.5, stock: 1 }), vendCheck(5, { price: 1, stock: 0 }), vendCheck(0.1 + 0.2, { price: 0.3, stock: 1 })]).toEqual(['ok', 'short', 'empty', 'ok']);
    expect(changeCoins(3.5, [0.5, 1, 2])).toEqual([2, 1, 0.5]);
    expect(changeCoins(0.3, [0.1, 0.2])).toEqual([0.2, 0.1]);
    expect(changeCoins(0.25, [0.1])).toEqual([0.1, 0.1]);
    expect([money(2.5, '¥'), money(-1), money(0.1 + 0.2, '$')]).toEqual(['¥2.50', '0.00', '$0.30']);
  });

  it('traffic light: times and the phase of a cycling light', () => {
    expect([parseTimes('8 2 6'), parseTimes('3, 1'), parseTimes('0 500 x'), parseTimes('')]).toEqual([[8, 2, 6], [3, 1, 6], [8, 120, 6], [8, 2, 6]]);
    expect([0, 7999, 8000, 9999, 10000, 15999, 16000].map((ms) => lightPhase(ms, [8, 2, 6]))).toEqual([
      { phase: 'green', left: 8 }, { phase: 'green', left: 1 }, { phase: 'yellow', left: 2 }, { phase: 'yellow', left: 1 },
      { phase: 'red', left: 6 }, { phase: 'red', left: 1 }, { phase: 'green', left: 8 },
    ]);
  });

  it('thermostat: the dial, the pointer, the drift, the mode and the unit', () => {
    expect([thermoAngle(10, 10, 30), thermoAngle(30, 10, 30), thermoAngle(20, 10, 30), thermoAngle(99, 10, 30)]).toEqual([45, 315, 180, 315]);
    // straight down is the dead zone: its left half is the low end, its right half the high end
    expect([thermoValue(0, -1, 10, 30), thermoValue(-1, 0, 10, 30), thermoValue(1, 0, 10, 30), thermoValue(-0.1, 1, 10, 30), thermoValue(0.1, 1, 10, 30)]).toEqual([20, 13.5, 26.5, 10, 30]);
    expect([thermoDrift(18, 21, 60000, 1), thermoDrift(18, 21, 600000, 1), thermoDrift(24, 21, 30000, 2), thermoDrift(21, 21, 1000, 1)]).toEqual([19, 21, 23, 21]);
    expect([thermoMode(18, 21), thermoMode(21.2, 21), thermoMode(22, 21)]).toEqual(['heat', 'idle', 'cool']);
    expect([tempIn(21, 'C'), tempIn(21, 'F'), tempIn(-40, 'F'), tempIn(18.5, 'F')]).toEqual([21, 69.8, -40, 65.3]);
  });

  it('tic-tac-toe: winner, turn and a computer that never loses', () => {
    const b = (s: string) => [...s].map((c) => (c === '.' ? '' : c));
    expect(tttWinner(b('xxxoo....'))).toEqual({ winner: 'x', line: [0, 1, 2] });
    expect(tttWinner(b('x.o.x.o.x'))).toEqual({ winner: 'x', line: [0, 4, 8] });
    expect(tttWinner(b('xoxxoooxx'))).toEqual({ winner: 'draw', line: [] });
    expect(tttWinner(b('xo.......'))).toBeNull();
    expect([tttTurn(b('.........')), tttTurn(b('x........')), tttTurn(b('xo.......'))]).toEqual(['x', 'o', 'x']);
    // centre first, take a win, block a win, nothing once it is over
    expect(tttBest(b('.........'), 'x')).toBe(4);
    expect(tttBest(b('x........'), 'o')).toBe(4);
    expect(tttBest(b('xx.oo....'), 'x')).toBe(2);
    expect(tttBest(b('oo..x..x.'), 'x')).toBe(2);
    expect(tttBest(b('xxxoo....'), 'o')).toBe(-1);
    // whatever x plays, o with tttBest never loses
    const games = (board: string[]): string[] => {
      const w = tttWinner(board);
      if (w) return [w.winner];
      if (tttTurn(board) === 'o') {
        const next = board.slice();
        next[tttBest(board, 'o')] = 'o';
        return games(next);
      }
      return board.flatMap((c, i) => {
        if (c) return [];
        const next = board.slice();
        next[i] = 'x';
        return games(next);
      });
    };
    const ends = games(Array(9).fill(''));
    expect(ends.length).toBeGreaterThan(10);
    expect(ends).not.toContain('x');
  });

  it('peg board: text in and out, and lines without gaps', () => {
    expect(pegEncode([1, 0, 2, 0, 0, 3], 3)).toBe('1.2\n..3');
    expect(pegDecode('1.2/..3', 3, 2)).toEqual([1, 0, 2, 0, 0, 3]);
    expect(pegDecode('19\n7', 2, 2, 6)).toEqual([1, 0, 0, 0]);
    expect(pegLine(0, 3, 4)).toEqual([0, 1, 2, 3]);
    expect(pegLine(0, 10, 4)).toEqual([0, 5, 10]);
    expect(pegLine(3, 12, 4)).toEqual([3, 6, 9, 12]);
    expect(pegLine(5, 5, 4)).toEqual([5]);
  });

  it('drum pad: keys, voices and pads', () => {
    expect(PAD_KEYS.length).toBe(16);
    expect(['1', 'Q', 'v', 'p', '4'].map(padKey)).toEqual([0, 4, 15, -1, 3]);
    expect(drumVoice('Kick')).toEqual({ tone: true, noise: false, freq: 150, to: 45, decay: 0.45 });
    expect(drumVoice('hat')).toMatchObject({ tone: false, noise: true });
    expect(drumVoice('snare')).toMatchObject({ tone: true, noise: true });
    // an unknown name still gets a sound, the same one every time
    expect(drumVoice('zap')).toEqual(drumVoice('zap'));
    expect(drumVoice('zap').tone).toBe(true);
    expect(parsePads('kick| snare |hat|')).toEqual(['kick', 'snare', 'hat']);
    expect(parsePads('').length).toBe(12);
  });

  it('music box: pins in and out, step time and the notes at a step', () => {
    expect(pinsEncode([[true, false], [false, true]])).toBe('x.\n.x');
    expect(pinsDecode('x./.X', 2, 3)).toEqual([[true, false, false], [false, true, false]]);
    expect(pinsDecode('', 1, 2)).toEqual([[false, false]]);
    expect([100, 120, 10, 1000].map(stepMs)).toEqual([300, 250, 1000, 100]);
    expect(pinsAt([[true, false], [true, true], [false, false]], 0)).toEqual([0, 1]);
  });

  it('exports the helpers from the widgets barrel', () => {
    for (const name of ['calcStep', 'calcRun', 'ticketLabel', 'queueAhead', 'parseScorePoints', 'stopwatchFace', 'nextStop', 'parseItems', 'changeCoins', 'lightPhase', 'thermoAngle', 'thermoValue', 'thermoDrift', 'tttBest', 'pegLine', 'padKey', 'drumVoice', 'pinsDecode', 'stepMs'])
      expect(typeof (widgets as any)[name], name).toBe('function');
  });
});

describe('17.32 everyday machines', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.32');
  });

  it('registers twelve widgets under 17.32 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.32']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/everyday-machines.html');
    const doc = read('docs/everyday-machines-17-32.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.32');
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
    expect(read('showcase/index.html')).toContain('./everyday-machines.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'everyday-machines');
    expect((COLLECTIONS as any[])[5]).toBe(tab);
    expect(tab.page).toBe('./everyday-machines.html');
    expect(tab.since).toBe('17.32');
    expect(tab.items.length).toBe(8);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/everyday-machines.html');
    expect(read('CHANGELOG.md')).toContain('## [17.32.0]');
    expect(read('CHANGELOG.md')).toContain('17.32 everyday machines');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-calculator');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.32')");
  });

  it('remounts every catalog example cleanly', () => {
    for (const c of cat as any[]) {
      const host = document.createElement('div');
      host.innerHTML = c.usage;
      document.body.append(host);
      const el = host.querySelector(`mo-${c.id}`) as HTMLElement;
      expect(el, c.id).toBeTruthy();
      const count = el.querySelectorAll('*').length;
      const text = el.textContent;
      el.remove();
      host.prepend(el);
      expect(el.querySelectorAll('*').length, c.id).toBe(count);
      expect(el.textContent, c.id).toBe(text);
      host.remove();
    }
  });

  it('calculator works from its keys, the keyboard and a script', () => {
    const el = mount<any>('<mo-calculator label="Calc"></mo-calculator>');
    const inputs = events(el, 'input');
    const results = events(el, 'result');
    const root = el.querySelector('.usa-calc') as HTMLElement;
    const screen = el.querySelector('output.usa-calc-screen') as HTMLElement;
    const btn = (k: string) => el.querySelector(`button[data-key="${k}"]`) as HTMLButtonElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Calc');
    expect(el.querySelectorAll('button.usa-calc-key').length).toBe(20);
    expect(screen.textContent).toBe('0');
    expect(screen.getAttribute('aria-live')).toBe('polite');
    expect(btn('÷').getAttribute('aria-label')).toBe('Divide');
    expect(btn('⌫').getAttribute('aria-label')).toBe('Delete');
    expect(btn('7').hasAttribute('aria-label')).toBe(false);
    // by its keys: 12 + 7 =
    for (const k of ['1', '2', '+']) btn(k).click();
    expect(btn('+').getAttribute('aria-pressed')).toBe('true');
    expect(screen.textContent).toBe('12');
    btn('7').click();
    expect(btn('+').getAttribute('aria-pressed')).toBe('false');
    btn('=').click();
    expect(screen.textContent).toBe('19');
    expect(inputs[0]).toEqual({ key: '1', display: '1' });
    expect(inputs.length).toBe(5);
    expect(results).toEqual([{ value: 19, display: '19', expression: '12 + 7' }]);
    // from the keyboard: left to right, then = again repeats the last step
    for (const k of ['2', '+', '3', '*', '4', 'Enter']) key(root, k);
    expect(results.at(-1)).toEqual({ value: 20, display: '20', expression: '2 + 3 × 4' });
    key(root, '=');
    expect(results.at(-1)).toEqual({ value: 80, display: '80', expression: '20 × 4' });
    expect(el.value).toBe(80);
    key(root, 'Escape');
    expect(el.display).toBe('0');
    for (const k of ['1', '2', '3', 'Backspace']) key(root, k);
    expect(el.display).toBe('12');
    // the Delete key on the calculator does the same
    btn('⌫').click();
    expect(el.display).toBe('1');
    expect(inputs.at(-1)).toEqual({ key: '⌫', display: '1' });
    // Enter on a focused key is that key's own click, and Space never types
    const before = inputs.length;
    key(btn('7'), 'Enter');
    key(root, ' ');
    expect(inputs.length).toBe(before);
    // a script, and division by zero
    el.clear();
    for (const k of ['1', '/', '0', '=']) el.press(k);
    expect(screen.textContent).toBe('Error');
    expect(root.hasAttribute('data-error')).toBe(true);
    expect(Number.isNaN(results.at(-1).value)).toBe(true);
    expect(results.at(-1).expression).toBe('1 ÷ 0');
    el.press('5');
    expect(el.display).toBe('5');
    expect(root.hasAttribute('data-error')).toBe(false);
    el.press('nope');
    expect(el.display).toBe('5');

    expect(mount<any>('<mo-calculator value="3.5"></mo-calculator>').display).toBe('3.5');
    const off = mount<any>('<mo-calculator disabled></mo-calculator>');
    const offIn = events(off, 'input');
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    off.press('4');
    key(off.querySelector('.usa-calc')!, '4');
    expect(offIn).toEqual([]);
    expect(off.display).toBe('0');
  });

  it('ticket-dispenser hands out numbers and calls them in turn', () => {
    const el = mount<any>('<mo-ticket-dispenser prefix="A" next="24" serving="20" per="3"></mo-ticket-dispenser>');
    const takes = events(el, 'take');
    const calls = events(el, 'call');
    const now = el.querySelector('output.usa-ticket-now') as HTMLElement;
    const paper = el.querySelector('output.usa-ticket-paper') as HTMLElement;
    const take = el.querySelector('button.usa-ticket-take') as HTMLButtonElement;
    const call = el.querySelector('button.usa-machine-pill') as HTMLButtonElement;
    expect(el.querySelector('.usa-ticket')!.getAttribute('aria-label')).toBe('Queue');
    expect(now.textContent).toBe('A020');
    expect(now.getAttribute('aria-live')).toBe('polite');
    expect([el.issued, el.serving, el.waiting]).toEqual([23, 20, 3]);
    expect(el.querySelector('.usa-ticket-wait')!.textContent).toBe('3 waiting');
    expect(take.textContent).toBe('Take a number');
    expect(call.textContent).toBe('Call next');
    take.click();
    expect(takes).toEqual([{ number: 24, label: 'A024', ahead: 3, minutes: 9 }]);
    expect(paper.textContent).toBe('A024');
    expect(paper.getAttribute('aria-label')).toBe('Your ticket A024, 3 ahead');
    expect(el.querySelector('.usa-ticket-wait')!.textContent).toBe('4 waiting');
    call.click();
    expect(calls).toEqual([{ number: 21, label: 'A021', waiting: 3 }]);
    expect(now.textContent).toBe('A021');
    el.call();
    el.call();
    el.call();
    expect(el.serving).toBe(24);
    expect(call.disabled).toBe(true);
    el.call();
    expect(calls.length).toBe(4);

    const fresh = mount<any>('<mo-ticket-dispenser take-label="取号" call-label="叫号"></mo-ticket-dispenser>');
    expect(fresh.querySelector('output.usa-ticket-now')!.textContent).toBe('—');
    expect((fresh.querySelector('button.usa-machine-pill') as HTMLButtonElement).disabled).toBe(true);
    expect(fresh.querySelector('button.usa-ticket-take')!.textContent).toBe('取号');
    const got = events(fresh, 'take');
    fresh.take();
    expect(got).toEqual([{ number: 1, label: 'A001', ahead: 0, minutes: 0 }]);

    const roll = mount<any>('<mo-ticket-dispenser prefix="" digits="2" next="99"></mo-ticket-dispenser>');
    const rolled = events(roll, 'take');
    roll.take();
    roll.take();
    expect(rolled.map((t) => t.label)).toEqual(['99', '01']);

    const off = mount<any>('<mo-ticket-dispenser disabled></mo-ticket-dispenser>');
    const offTakes = events(off, 'take');
    off.take();
    expect(offTakes).toEqual([]);
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
  });

  it('scoreboard adds, takes back, counts periods and resets', () => {
    const el = mount<any>('<mo-scoreboard home-label="Lions" away-label="Bears" points="1 2 3" periods="2"></mo-scoreboard>');
    const scores = events(el, 'score');
    const periods = events(el, 'period');
    const teams = [...el.querySelectorAll('.usa-score-team')] as HTMLElement[];
    const home = [...teams[0].querySelectorAll('button')] as HTMLButtonElement[];
    const away = [...teams[1].querySelectorAll('button')] as HTMLButtonElement[];
    const cards = teams[0].querySelector('output.usa-score-cards') as HTMLElement;
    expect(home.map((b) => b.getAttribute('aria-label'))).toEqual(['Lions minus 1', 'Lions plus 1', 'Lions plus 2', 'Lions plus 3']);
    expect(away[3].getAttribute('aria-label')).toBe('Bears plus 3');
    expect(home[0].disabled).toBe(true);
    expect(cards.getAttribute('aria-label')).toBe('Lions 0');
    expect(cards.querySelectorAll('.usa-score-card').length).toBe(2);
    expect(cards.textContent).toBe('00');
    home[3].click();
    expect(scores).toEqual([{ side: 'home', by: 3, home: 3, away: 0, lead: 'home' }]);
    expect(cards.getAttribute('aria-label')).toBe('Lions 3');
    expect(cards.textContent).toBe('03');
    expect(teams[0].hasAttribute('data-lead')).toBe(true);
    expect(home[0].disabled).toBe(false);
    away[2].click();
    el.add('away', 2);
    expect(scores.at(-1)).toEqual({ side: 'away', by: 2, home: 3, away: 4, lead: 'away' });
    expect(teams[1].hasAttribute('data-lead')).toBe(true);
    expect(teams[0].hasAttribute('data-lead')).toBe(false);
    home[0].click();
    expect(scores.at(-1)).toEqual({ side: 'home', by: -1, home: 2, away: 4, lead: 'away' });
    // never below 0, and a change of nothing is no event
    el.add('home', -10);
    expect(scores.at(-1)).toMatchObject({ side: 'home', by: -2, home: 0 });
    const n = scores.length;
    el.add('home', 0);
    el.add('home', -1);
    expect(scores.length).toBe(n);
    el.setScore(105, 7);
    expect([el.home, el.away]).toEqual([105, 7]);
    expect(cards.textContent).toBe('105');
    // periods
    const period = el.querySelector('output.usa-score-period') as HTMLElement;
    const next = el.querySelector('.usa-score-mid button') as HTMLButtonElement;
    expect(period.textContent).toBe('P1');
    expect(period.getAttribute('aria-label')).toBe('Period 1 of 2');
    next.click();
    expect(periods).toEqual([{ period: 2 }]);
    expect(period.textContent).toBe('P2');
    expect(next.disabled).toBe(true);
    el.nextPeriod();
    expect(periods.length).toBe(1);
    el.reset();
    expect([el.home, el.away, el.period]).toEqual([0, 0, 1]);

    const plain = mount<any>('<mo-scoreboard periods="0" home-score="7"></mo-scoreboard>');
    expect(plain.querySelector('output.usa-score-period')).toBeNull();
    expect(plain.home).toBe(7);
    expect(plain.querySelector('.usa-score-team button')!.getAttribute('aria-label')).toBe('Home minus 1');
  });

  it('stopwatch runs on the clock, takes laps, stops and resets', () => {
    fakeClock();
    const el = mount<any>('<mo-stopwatch></mo-stopwatch>');
    const starts = events(el, 'start');
    const stops = events(el, 'stop');
    const laps = events(el, 'lap');
    const resets = events(el, 'reset');
    const go = el.querySelector('button.usa-watch-go') as HTMLButtonElement;
    const lapBtn = el.querySelector('button.usa-watch-lap') as HTMLButtonElement;
    const face = el.querySelector('.usa-watch-face') as HTMLElement;
    expect(face.getAttribute('role')).toBe('timer');
    expect(face.textContent).toBe('0:00.00');
    expect(go.textContent).toBe('Start');
    expect(lapBtn.textContent).toBe('Lap');
    expect(lapBtn.disabled).toBe(true);
    go.click();
    expect(starts).toEqual([{ elapsed: 0 }]);
    expect(el.running).toBe(true);
    expect(go.textContent).toBe('Stop');
    expect(lapBtn.disabled).toBe(false);
    vi.advanceTimersByTime(1500);
    expect(face.textContent).toBe('0:01.50');
    lapBtn.click();
    vi.advanceTimersByTime(1000);
    lapBtn.click();
    vi.advanceTimersByTime(2000);
    el.lap();
    expect(laps).toEqual([{ lap: 1, time: 1500, split: 1500 }, { lap: 2, time: 1000, split: 2500 }, { lap: 3, time: 2000, split: 4500 }]);
    const rows = [...el.querySelectorAll('.usa-watch-laps li')] as HTMLElement[];
    // newest first; the fastest and slowest marked
    expect(rows.map((r) => r.firstElementChild!.textContent)).toEqual(['Lap 3', 'Lap 2', 'Lap 1']);
    expect(rows.map((r) => r.dataset.mark ?? '')).toEqual(['worst', 'best', '']);
    expect(rows[1].getAttribute('aria-label')).toBe('Lap 2, 0:01.00, fastest');
    go.click();
    expect(stops).toEqual([{ elapsed: 4500 }]);
    expect(el.querySelector('.usa-watch .usa-machine-sr')!.textContent).toBe('Stopped at 0:04.50');
    expect(lapBtn.textContent).toBe('Reset');
    vi.advanceTimersByTime(1000);
    expect(el.elapsed).toBe(4500);
    expect(face.textContent).toBe('0:04.50');
    el.lap();
    expect(laps.length).toBe(3);
    lapBtn.click();
    expect(resets.length).toBe(1);
    expect(face.textContent).toBe('0:00.00');
    expect(el.laps).toEqual([]);
    expect(lapBtn.disabled).toBe(true);
    el.start();
    vi.advanceTimersByTime(200);
    el.stop();
    expect(stops.at(-1)).toEqual({ elapsed: 200 });
    // reset only while stopped
    el.start();
    el.reset();
    expect(el.running).toBe(true);
    el.stop();

    const off = mount<any>('<mo-stopwatch disabled start-label="开始"></mo-stopwatch>');
    expect(off.querySelector('button.usa-watch-go')!.textContent).toBe('开始');
    off.start();
    expect(off.running).toBe(false);
  });

  it('elevator-panel takes calls, keeps its direction, turns round and works its doors', () => {
    fakeClock();
    const el = mount<any>('<mo-elevator-panel floors="B1 1 2 3" floor="1" travel-ms="100" door-ms="400"></mo-elevator-panel>');
    const calls = events(el, 'call');
    const arrives = events(el, 'arrive');
    const doors = events(el, 'door');
    const btns = [...el.querySelectorAll('.usa-lift-buttons button')] as HTMLButtonElement[];
    const byFloor = (f: string) => btns.find((b) => b.textContent === f)!;
    const status = el.querySelector('.usa-lift-panel output.usa-machine-sr') as HTMLElement;
    const [openBtn, closeBtn] = [...el.querySelectorAll('.usa-lift-doors button')] as HTMLButtonElement[];
    // highest at the top of the panel
    expect(btns.map((b) => b.getAttribute('aria-label'))).toEqual(['Floor 3', 'Floor 2', 'Floor 1', 'Floor B1']);
    expect(btns.every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
    expect([openBtn.getAttribute('aria-label'), closeBtn.getAttribute('aria-label')]).toEqual(['Open doors', 'Close doors']);
    expect([el.floor, el.index, el.direction, el.doorOpen]).toEqual(['1', 1, '', false]);
    expect(status.textContent).toBe('Floor 1');
    byFloor('3').click();
    el.call('B1');
    expect(calls).toEqual([{ floor: '3', index: 3 }, { floor: 'B1', index: 0 }]);
    expect(el.calls).toEqual(['B1', '3']);
    expect(byFloor('3').getAttribute('aria-pressed')).toBe('true');
    expect(el.direction).toBe('up');
    vi.advanceTimersByTime(100);
    expect(el.floor).toBe('2');
    expect(status.textContent).toBe('2, going up');
    vi.advanceTimersByTime(100);
    expect(arrives).toEqual([{ floor: '3', index: 3 }]);
    expect(doors).toEqual([{ open: true, floor: '3' }]);
    expect(el.doorOpen).toBe(true);
    expect(byFloor('3').getAttribute('aria-pressed')).toBe('false');
    expect(el.calls).toEqual(['B1']);
    expect(status.textContent).toBe('3, doors open');
    // a call while the doors are open waits for them to close
    vi.advanceTimersByTime(400);
    expect(doors.at(-1)).toEqual({ open: false, floor: '3' });
    expect(status.textContent).toBe('3, doors closing');
    vi.advanceTimersByTime(140);
    expect(el.direction).toBe('down');
    vi.advanceTimersByTime(300);
    expect(arrives.at(-1)).toEqual({ floor: 'B1', index: 0 });
    expect(el.calls).toEqual([]);
    // Close shuts the doors early; Open opens them again while the car stands
    closeBtn.click();
    expect(el.doorOpen).toBe(false);
    vi.advanceTimersByTime(200);
    expect(el.direction).toBe('');
    expect(status.textContent).toBe('Floor B1');
    openBtn.click();
    expect(el.doorOpen).toBe(true);
    vi.advanceTimersByTime(400);
    expect(el.doorOpen).toBe(false);
    // calling the floor the car stands at opens the doors instead of lighting the button
    const n = calls.length;
    el.call('B1');
    expect(calls.length).toBe(n);
    expect(el.doorOpen).toBe(true);
    el.call('nowhere');
    expect(calls.length).toBe(n);

    const off = mount<any>('<mo-elevator-panel disabled></mo-elevator-panel>');
    expect(off.querySelectorAll('.usa-lift-buttons button').length).toBe(6);
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    off.call('3');
    expect(off.calls).toEqual([]);
  });

  it('vending-machine takes coins, sells, refuses, gives change and refunds', () => {
    const el = mount<any>('<mo-vending-machine items="Water:1.5|Cola:2:0|Juice:2.5" coins="0.5 1 2" currency="$"></mo-vending-machine>');
    const credits = events(el, 'credit');
    const vends = events(el, 'vend');
    const refuses = events(el, 'refuse');
    const refunds = events(el, 'refund');
    const takes = events(el, 'take');
    const slots = [...el.querySelectorAll('button.usa-vend-slot')] as HTMLButtonElement[];
    const display = el.querySelector('output.usa-vend-display') as HTMLElement;
    const coin = (v: string) => el.querySelector(`button.usa-vend-coin[data-coin="${v}"]`) as HTMLButtonElement;
    const padKey = (k: string) => el.querySelector(`.usa-vend-pad button[data-key="${k}"]`) as HTMLButtonElement;
    const [refundBtn, takeBtn] = [...el.querySelectorAll('button.usa-machine-pill')] as HTMLButtonElement[];
    expect(slots.map((s) => s.getAttribute('aria-label'))).toEqual(['A1, Water, $1.50, 3 left', 'A2, Cola, $2.00, sold out', 'A3, Juice, $2.50, 3 left']);
    expect([...el.querySelectorAll('.usa-vend-pad button')].map((b) => b.textContent)).toEqual(['A', '1', '2', '3', 'C']);
    expect([...el.querySelectorAll('button.usa-vend-coin')].map((b) => b.getAttribute('aria-label'))).toEqual(['Insert $0.50', 'Insert $1.00', 'Insert $2.00']);
    expect(display.textContent).toBe('Insert coins');
    expect(display.getAttribute('aria-live')).toBe('polite');
    expect(refundBtn.disabled).toBe(true);
    expect(takeBtn.hidden).toBe(true);
    slots[0].click();
    expect(refuses).toEqual([{ code: 'A1', reason: 'short', need: 1.5 }]);
    expect(display.textContent).toBe('Water $1.50: insert $1.50 more');
    coin('1').click();
    expect(credits).toEqual([{ coin: 1, credit: 1 }]);
    expect(display.textContent).toBe('Credit $1.00');
    expect(slots[0].hasAttribute('data-afford')).toBe(false);
    coin('2').click();
    expect(el.credit).toBe(3);
    expect(slots[0].hasAttribute('data-afford')).toBe(true);
    expect(refundBtn.disabled).toBe(false);
    slots[1].click();
    expect(refuses.at(-1)).toEqual({ code: 'A2', reason: 'empty', need: 0 });
    expect(display.textContent).toBe('A2 sold out');
    // by the keypad: letter, then number
    padKey('A').click();
    expect(display.textContent).toBe('A_');
    padKey('3').click();
    expect(vends).toEqual([{ code: 'A3', name: 'Juice', price: 2.5, change: 0.5, coins: [0.5] }]);
    expect(display.textContent).toBe('Enjoy! Change $0.50');
    expect(el.credit).toBe(0);
    expect(el.tray).toEqual(['Juice']);
    expect(el.items[2].stock).toBe(2);
    expect(slots[2].getAttribute('aria-label')).toBe('A3, Juice, $2.50, 2 left');
    expect(takeBtn.hidden).toBe(false);
    expect(el.querySelector('.usa-vend-cup')!.textContent).toBe('$0.50');
    padKey('1').click();
    expect(display.textContent).toBe('Letter first');
    padKey('A').click();
    padKey('C').click();
    expect(display.textContent).toBe('Insert coins');
    // coin return
    el.insert(2);
    el.insert(0.2);
    expect(credits.length).toBe(3);
    el.refund();
    expect(refunds).toEqual([{ amount: 2, coins: [2] }]);
    expect(display.textContent).toBe('Returned $2.00');
    el.choose('z9');
    expect(display.textContent).toBe('No slot Z9');
    takeBtn.click();
    expect(takes).toEqual([{ items: ['Juice'] }]);
    expect(takeBtn.hidden).toBe(true);
    expect(el.tray).toEqual([]);

    const plain = mount<any>('<mo-vending-machine></mo-vending-machine>');
    expect(plain.items.map((i: any) => i.code)).toEqual(['A1', 'A2', 'A3', 'B1', 'B2', 'B3']);
    const off = mount<any>('<mo-vending-machine disabled></mo-vending-machine>');
    const offCredit = events(off, 'credit');
    off.insert(1);
    expect(offCredit).toEqual([]);
    expect([...off.querySelectorAll('.usa-vend-slot')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
  });

  it('traffic-light changes on a push, counts down the walk and cycles with auto', () => {
    fakeClock();
    const el = mount<any>('<mo-traffic-light times="3 1 2" wait="0.5"></mo-traffic-light>');
    const changes = events(el, 'change');
    const counts = events(el, 'count');
    const requests = events(el, 'request');
    const push = el.querySelector('button.usa-traffic-push') as HTMLButtonElement;
    const status = el.querySelector('.usa-traffic output.usa-machine-sr') as HTMLElement;
    const lamp = (c: string) => el.querySelector(`.usa-traffic-lamp[data-color="${c}"]`) as HTMLElement;
    expect(push.getAttribute('aria-label')).toBe('Push to cross');
    expect(push.getAttribute('aria-pressed')).toBe('false');
    expect(el.phase).toBe('green');
    expect(lamp('green').hasAttribute('data-on')).toBe(true);
    expect(status.textContent).toBe('Cars: green. Do not walk');
    // without a push nothing changes
    vi.advanceTimersByTime(10000);
    expect(changes).toEqual([]);
    push.click();
    push.click();
    expect(requests.length).toBe(1);
    expect(el.waiting).toBe(true);
    expect(push.getAttribute('aria-pressed')).toBe('true');
    expect(status.textContent).toBe('Cars: green. Wait');
    vi.advanceTimersByTime(500);
    expect(changes).toEqual([{ phase: 'yellow', walk: false }]);
    expect(lamp('yellow').hasAttribute('data-on')).toBe(true);
    expect(status.textContent).toBe('Cars: yellow. Wait');
    vi.advanceTimersByTime(1000);
    expect(changes.at(-1)).toEqual({ phase: 'red', walk: true });
    expect(el.walk).toBe(true);
    expect(el.waiting).toBe(false);
    expect(push.getAttribute('aria-pressed')).toBe('false');
    expect(status.textContent).toBe('Cars stop. Walk, 2 seconds');
    expect(el.querySelector('.usa-traffic-count')!.textContent).toBe('2');
    // a push while walking does nothing
    push.click();
    expect(requests.length).toBe(1);
    vi.advanceTimersByTime(2000);
    expect(counts).toEqual([{ left: 2 }, { left: 1 }]);
    expect(changes.at(-1)).toEqual({ phase: 'green', walk: false });
    vi.advanceTimersByTime(10000);
    expect(changes.length).toBe(3);

    const auto = mount<any>('<mo-traffic-light times="2 1 1" auto></mo-traffic-light>');
    const cycle = events(auto, 'change');
    vi.advanceTimersByTime(2000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(1000);
    vi.advanceTimersByTime(2000);
    expect(cycle.map((c) => c.phase)).toEqual(['yellow', 'red', 'green', 'yellow']);

    const off = mount<any>('<mo-traffic-light disabled></mo-traffic-light>');
    off.request();
    expect(off.waiting).toBe(false);
    expect((off.querySelector('button.usa-traffic-push') as HTMLButtonElement).disabled).toBe(true);
  });

  it('thermostat turns by key and pointer, drifts the room, reports the mode and switches the unit', () => {
    fakeClock();
    const el = mount<any>('<mo-thermostat value="21" room="18" rate="6" label="Heat"></mo-thermostat>');
    const inputs = events(el, 'input');
    const changes = events(el, 'change');
    const modes = events(el, 'mode');
    const dial = el.querySelector('[role="slider"]') as HTMLElement;
    const status = el.querySelector('.usa-thermo output.usa-machine-sr') as HTMLElement;
    expect(dial.getAttribute('aria-label')).toBe('Heat');
    expect([dial.getAttribute('aria-valuemin'), dial.getAttribute('aria-valuemax'), dial.getAttribute('aria-valuenow')]).toEqual(['10', '30', '21']);
    expect(dial.getAttribute('aria-valuetext')).toBe('21°C, room 18°C, heating');
    expect(dial.tabIndex).toBe(0);
    expect(el.mode).toBe('heat');
    key(dial, 'ArrowUp');
    expect(inputs).toEqual([{ value: 21.5 }]);
    expect(changes).toEqual([{ value: 21.5 }]);
    key(dial, 'PageDown');
    expect(el.value).toBe(20.5);
    key(dial, 'End');
    expect(el.value).toBe(30);
    key(dial, 'Home');
    expect(el.value).toBe(10);
    expect(modes).toEqual([{ mode: 'cool', room: 18 }]);
    expect(status.textContent).toBe('Room 18°C, cooling');
    // set from a script: input but no change
    const settled = changes.length;
    el.value = 19;
    expect(inputs.at(-1)).toEqual({ value: 19 });
    expect(changes.length).toBe(settled);
    expect(modes.at(-1)).toEqual({ mode: 'heat', room: 18 });
    // the room drifts toward the target and stops on it
    vi.advanceTimersByTime(10000);
    expect(el.room).toBe(19);
    expect(el.mode).toBe('idle');
    expect(modes.at(-1).mode).toBe('idle');
    expect(dial.getAttribute('aria-valuetext')).toBe('19°C, room 19°C, holding');
    // °C / °F
    const unit = el.querySelector('.usa-thermo-foot button') as HTMLButtonElement;
    expect(unit.getAttribute('aria-label')).toBe('Show Fahrenheit');
    unit.click();
    expect(el.unit).toBe('F');
    expect(unit.getAttribute('aria-label')).toBe('Show Celsius');
    expect(dial.getAttribute('aria-valuetext')).toBe('66.2°F, room 66.2°F, holding');
    expect(dial.getAttribute('aria-valuenow')).toBe('19');
    el.setUnit('C');
    expect(el.unit).toBe('C');
    // drag round the dial: the top is the middle, the right three quarters up
    box(dial, 100, 100);
    dial.dispatchEvent(pointer('pointerdown', { clientX: 50, clientY: 0 }));
    expect(el.value).toBe(20);
    dial.dispatchEvent(pointer('pointermove', { clientX: 100, clientY: 50 }));
    expect(el.value).toBe(26.5);
    dial.dispatchEvent(pointer('pointerup', { clientX: 100, clientY: 50 }));
    expect(changes.at(-1)).toEqual({ value: 26.5 });

    const off = mount<any>('<mo-thermostat disabled></mo-thermostat>');
    const offDial = off.querySelector('[role="slider"]') as HTMLElement;
    expect(offDial.getAttribute('aria-disabled')).toBe('true');
    key(offDial, 'ArrowUp');
    expect(off.value).toBe(21);
  });

  it('tic-tac-toe plays two people or against a computer that never loses', () => {
    fakeClock();
    const el = mount<any>('<mo-tic-tac-toe computer="o" think-ms="100"></mo-tic-tac-toe>');
    const moves = events(el, 'move');
    const ends = events(el, 'end');
    const cells = [...el.querySelectorAll('button.usa-ttt-cell')] as HTMLButtonElement[];
    const status = el.querySelector('output.usa-ttt-status') as HTMLElement;
    expect(el.querySelector('.usa-ttt-grid')!.getAttribute('aria-label')).toBe('Noughts and crosses');
    expect(cells.length).toBe(9);
    expect(cells[0].getAttribute('aria-label')).toBe('Row 1, column 1, empty');
    expect(cells.map((c) => c.tabIndex)).toEqual([-1, -1, -1, -1, 0, -1, -1, -1, -1]);
    expect(status.textContent).toBe('X to move');
    cells[0].click();
    expect(moves).toEqual([{ cell: 0, row: 1, column: 1, player: 'x', by: 'person' }]);
    expect(cells[0].getAttribute('aria-label')).toBe('Row 1, column 1, X');
    expect(status.textContent).toBe('O is thinking');
    // not your turn while the computer thinks
    cells[1].click();
    expect(moves.length).toBe(1);
    vi.advanceTimersByTime(100);
    expect(moves[1]).toEqual({ cell: 4, row: 2, column: 2, player: 'o', by: 'computer' });
    expect(el.turn).toBe('x');
    // play the first empty square until the game ends: x never wins
    while (!el.winner) {
      el.play(el.board.indexOf(''));
      vi.advanceTimersByTime(100);
    }
    expect(['o', 'draw']).toContain(el.winner);
    expect(ends.length).toBe(1);
    expect(ends[0].winner).toBe(el.winner);
    expect(el.tally[el.winner]).toBe(1);
    expect(status.textContent).toBe(el.winner === 'draw' ? 'Draw' : 'O wins');
    const played = moves.length;
    el.play(el.board.indexOf(''));
    expect(moves.length).toBe(played);
    // New game
    (el.querySelector('.usa-ttt-foot button') as HTMLButtonElement).click();
    expect(el.board).toEqual(Array(9).fill(''));
    expect(el.winner).toBe('');
    expect(status.textContent).toBe('X to move');
    // the arrows move the one tab stop and stay inside the row
    cells[4].focus();
    key(cells[4], 'ArrowLeft');
    expect(document.activeElement).toBe(cells[3]);
    key(cells[3], 'ArrowLeft');
    expect(document.activeElement).toBe(cells[3]);
    key(cells[3], 'End');
    expect(document.activeElement).toBe(cells[5]);
    key(cells[5], 'ArrowUp');
    expect(document.activeElement).toBe(cells[2]);
    expect(cells[2].tabIndex).toBe(0);

    const two = mount<any>('<mo-tic-tac-toe></mo-tic-tac-toe>');
    const twoEnds = events(two, 'end');
    for (const i of [0, 3, 1, 4, 2]) two.play(i);
    expect(twoEnds).toEqual([{ winner: 'x', line: [0, 1, 2] }]);
    const twoCells = [...two.querySelectorAll('button.usa-ttt-cell')] as HTMLButtonElement[];
    expect(twoCells.map((c) => c.hasAttribute('data-win'))).toEqual([true, true, true, false, false, false, false, false, false]);
    expect(two.querySelector('output.usa-ttt-status')!.textContent).toBe('X wins');
    expect(two.querySelector('.usa-ttt-tally')!.textContent).toBe('X 1 · O 0 · Draw 0');

    const first = mount<any>('<mo-tic-tac-toe computer="x" think-ms="50"></mo-tic-tac-toe>');
    const firstMoves = events(first, 'move');
    vi.advanceTimersByTime(50);
    expect(firstMoves).toEqual([{ cell: 4, row: 2, column: 2, player: 'x', by: 'computer' }]);
  });

  it('peg-board sets pegs by tap, stroke and keys, keeps the picture as text and clears', () => {
    const el = mount<any>('<mo-peg-board cols="4" rows="3" value="1.../.2.."></mo-peg-board>');
    const changes = events(el, 'change');
    const swatches = [...el.querySelectorAll('.usa-peg-swatch')] as HTMLButtonElement[];
    const holes = [...el.querySelectorAll('button.usa-peg-hole')] as HTMLButtonElement[];
    const board = el.querySelector('.usa-peg-board') as HTMLElement;
    expect(el.querySelector('.usa-peg-tray')!.getAttribute('role')).toBe('radiogroup');
    expect(swatches.length).toBe(6);
    expect(swatches.map((s) => s.getAttribute('aria-label'))).toEqual(['1, red', '2, yellow', '3, green', '4, blue', '5, purple', '6, black']);
    expect(swatches.map((s) => s.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false', 'false', 'false', 'false']);
    expect(holes.length).toBe(12);
    expect(holes[0].getAttribute('aria-label')).toBe('Row 1, column 1, red');
    expect(holes[5].getAttribute('aria-label')).toBe('Row 2, column 2, yellow');
    expect(holes[1].getAttribute('aria-label')).toBe('Row 1, column 2, empty');
    expect(el.value).toBe('1...\n.2..\n....');
    expect(el.filled).toBe(2);
    expect(el.querySelector('.usa-peg-count')!.textContent).toBe('2 pegs');
    // a press sets a peg; the change comes when the stroke ends
    holes[1].dispatchEvent(pointer('pointerdown'));
    expect(changes).toEqual([]);
    board.dispatchEvent(pointer('pointerup'));
    expect(changes).toEqual([{ value: '11..\n.2..\n....', filled: 3 }]);
    // a stroke that starts on a peg of the picked colour pulls pegs out
    box(board, 40, 30);
    holes[0].dispatchEvent(pointer('pointerdown'));
    board.dispatchEvent(pointer('pointermove', { clientX: 15, clientY: 5 }));
    board.dispatchEvent(pointer('pointerup'));
    expect(changes.at(-1)).toEqual({ value: '....\n.2..\n....', filled: 1 });
    // a fast stroke fills every hole it crosses
    el.pick(3);
    expect(el.color).toBe(3);
    holes[8].dispatchEvent(pointer('pointerdown'));
    board.dispatchEvent(pointer('pointermove', { clientX: 35, clientY: 25 }));
    board.dispatchEvent(pointer('pointerup'));
    expect(changes.at(-1)).toEqual({ value: '....\n.2..\n3333', filled: 5 });
    // a digit picks a colour; Enter or Space (a click with no pointer) sets the focused hole; Delete pulls it
    key(holes[0], '2');
    expect(el.color).toBe(2);
    expect(swatches[1].getAttribute('aria-checked')).toBe('true');
    tap(holes[0]);
    expect(changes.at(-1).value).toBe('2...\n.2..\n3333');
    // a click after a real press is the press's own, not a second toggle
    const n = changes.length;
    press(holes[0]);
    expect(changes.length).toBe(n);
    holes[0].focus();
    key(holes[0], 'ArrowRight');
    expect(document.activeElement).toBe(holes[1]);
    key(holes[1], 'ArrowUp');
    expect(document.activeElement).toBe(holes[1]);
    key(holes[1], 'ArrowLeft');
    key(holes[0], 'Delete');
    expect(changes.at(-1)).toEqual({ value: '....\n.2..\n3333', filled: 5 });
    // arrows on the swatches move the colour
    key(swatches[1], 'ArrowRight');
    expect(el.color).toBe(3);
    expect(document.activeElement).toBe(swatches[2]);
    // Clear
    (el.querySelector('.usa-peg-foot button') as HTMLButtonElement).click();
    expect(changes.at(-1)).toEqual({ value: '....\n....\n....', filled: 0 });
    const cleared = changes.length;
    el.clear();
    expect(changes.length).toBe(cleared);
    // the picture as text, with colours the board does not have dropped
    el.value = '6..9';
    expect(el.value).toBe('6...\n....\n....');
    expect(holes[0].getAttribute('aria-label')).toBe('Row 1, column 1, black');

    const off = mount<any>('<mo-peg-board disabled></mo-peg-board>');
    const offChanges = events(off, 'change');
    const hole = off.querySelector('button.usa-peg-hole') as HTMLButtonElement;
    expect(hole.disabled).toBe(true);
    expect(off.querySelectorAll('button.usa-peg-hole').length).toBe(96);
    hole.dispatchEvent(pointer('pointerdown'));
    off.querySelector('.usa-peg-board')!.dispatchEvent(pointer('pointerup'));
    expect(offChanges).toEqual([]);
  });

  it('drum-pad hits on the press, from the keyboard and from a script', () => {
    const el = mount<any>('<mo-drum-pad pads="kick|snare|hat|clap|tom"></mo-drum-pad>');
    const hits = events(el, 'hit');
    const pads = [...el.querySelectorAll('button.usa-drum-pad')] as HTMLButtonElement[];
    expect(el.querySelector('.usa-drum')!.getAttribute('aria-label')).toBe('Drum pad');
    expect(pads.map((p) => p.getAttribute('aria-label'))).toEqual(['kick', 'snare', 'hat', 'clap', 'tom']);
    expect(pads.map((p) => p.getAttribute('aria-keyshortcuts'))).toEqual(['1', '2', '3', '4', 'Q']);
    pads[1].dispatchEvent(pointer('pointerdown'));
    expect(hits).toEqual([{ pad: 'snare', index: 1, key: '' }]);
    expect(pads[1].hasAttribute('data-hit')).toBe(true);
    // the click that follows a press is not a second hit
    press(pads[1]);
    expect(hits.length).toBe(1);
    // Enter or Space on a focused pad
    tap(pads[2]);
    expect(hits.at(-1)).toEqual({ pad: 'hat', index: 2, key: '' });
    key(pads[0], 'q');
    expect(hits.at(-1)).toEqual({ pad: 'tom', index: 4, key: 'q' });
    key(pads[0], 'Q', { repeat: true });
    key(pads[0], 'w');
    key(pads[0], '1', { ctrlKey: true });
    expect(hits.length).toBe(3);
    el.hit('clap');
    el.hit(9);
    el.hit('cowbell');
    expect(hits.at(-1)).toEqual({ pad: 'clap', index: 3, key: '' });
    expect(el.hits).toBe(4);
    expect(el.pads).toEqual(['kick', 'snare', 'hat', 'clap', 'tom']);

    expect(mount<any>('<mo-drum-pad></mo-drum-pad>').querySelectorAll('button.usa-drum-pad').length).toBe(12);
    const off = mount<any>('<mo-drum-pad disabled></mo-drum-pad>');
    const offHits = events(off, 'hit');
    off.hit(0);
    key(off.querySelector('button')!, '1');
    expect(offHits).toEqual([]);
    expect([...off.querySelectorAll('button')].every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
  });

  it('music-box turns by crank, keys and Play, rings the pins under the comb and edits its tune', () => {
    fakeClock();
    const el = mount<any>('<mo-music-box notes="C5 E5 G5" steps="4" pins="x.../.x../..x." tempo="120"></mo-music-box>');
    const steps = events(el, 'step');
    const changes = events(el, 'change');
    const plays = events(el, 'play');
    const stops = events(el, 'stop');
    const pins = [...el.querySelectorAll('button.usa-mbox-pin')] as HTMLButtonElement[];
    const crank = el.querySelector('[role="slider"]') as HTMLElement;
    const status = el.querySelector('.usa-mbox output.usa-machine-sr') as HTMLElement;
    const playBtn = el.querySelector('.usa-mbox-side button') as HTMLButtonElement;
    expect(el.querySelector('.usa-mbox-drum')!.getAttribute('aria-label')).toBe('Music box');
    expect(pins.length).toBe(12);
    // the highest note is the top row
    expect([pins[0], pins[1], pins[4]].map((p) => p.getAttribute('aria-label'))).toEqual(['G5, step 1', 'G5, step 2', 'E5, step 1']);
    expect(pins.map((p) => p.getAttribute('aria-pressed') === 'true')).toEqual([true, false, false, false, false, true, false, false, false, false, true, false]);
    expect(el.pins).toBe('x...\n.x..\n..x.');
    expect(crank.getAttribute('aria-label')).toBe('Crank');
    expect([crank.getAttribute('aria-valuemin'), crank.getAttribute('aria-valuemax'), crank.getAttribute('aria-valuenow')]).toEqual(['1', '4', '1']);
    expect(crank.getAttribute('aria-valuetext')).toBe('Step 1 of 4');
    key(crank, 'ArrowRight');
    expect(steps).toEqual([{ step: 2, notes: ['E5'] }]);
    expect(status.textContent).toBe('E5');
    expect(crank.getAttribute('aria-valuenow')).toBe('2');
    key(crank, 'ArrowRight');
    key(crank, 'ArrowRight');
    expect(steps.at(-1)).toEqual({ step: 4, notes: [] });
    expect(status.textContent).toBe('Step 4, rest');
    key(crank, 'ArrowRight');
    expect(steps.at(-1)).toEqual({ step: 1, notes: ['G5'] });
    key(crank, 'End');
    expect(steps.slice(-3).map((s) => s.step)).toEqual([2, 3, 4]);
    key(crank, 'Home');
    expect(steps.slice(-3).map((s) => s.step)).toEqual([3, 2, 1]);
    expect(el.step).toBe(0);
    // pins
    pins[3].click();
    expect(changes).toEqual([{ pins: 'x..x\n.x..\n..x.' }]);
    expect(pins[3].getAttribute('aria-pressed')).toBe('true');
    el.toggle(2, 0);
    expect(el.pins).toBe('x..x\n.x..\nx.x.');
    // Play turns it at the tempo (two steps a beat) and loops; Stop stops
    expect(playBtn.textContent).toBe('Play');
    playBtn.click();
    expect(plays.length).toBe(1);
    expect(el.playing).toBe(true);
    expect(playBtn.textContent).toBe('Stop');
    expect(playBtn.getAttribute('aria-pressed')).toBe('true');
    expect(steps.at(-1)).toEqual({ step: 1, notes: ['G5', 'C5'] });
    vi.advanceTimersByTime(250);
    expect(steps.at(-1)).toEqual({ step: 2, notes: ['E5'] });
    vi.advanceTimersByTime(750);
    expect(steps.slice(-3).map((s) => s.step)).toEqual([3, 4, 1]);
    playBtn.click();
    expect(stops.length).toBe(1);
    expect(el.playing).toBe(false);
    const n = steps.length;
    vi.advanceTimersByTime(1000);
    expect(steps.length).toBe(n);
    // drag the crank a quarter turn: two steps
    box(crank, 100, 100);
    crank.dispatchEvent(pointer('pointerdown', { clientX: 100, clientY: 50 }));
    crank.dispatchEvent(pointer('pointermove', { clientX: 50, clientY: 100 }));
    crank.dispatchEvent(pointer('pointerup', { clientX: 50, clientY: 100 }));
    expect(steps.slice(-2).map((s) => s.step)).toEqual([2, 3]);
    el.turn(-1);
    expect(el.step).toBe(1);
    el.pins = 'x/x/x';
    expect(el.pins).toBe('x...\nx...\nx...');
    // arrows move round the pins
    pins[0].focus();
    key(pins[0], 'ArrowDown');
    expect(document.activeElement).toBe(pins[4]);
    key(pins[4], 'End');
    expect(document.activeElement).toBe(pins[7]);

    expect(mount<any>('<mo-music-box></mo-music-box>').querySelectorAll('button.usa-mbox-pin').length).toBe(96);
    const off = mount<any>('<mo-music-box disabled></mo-music-box>');
    off.play();
    off.turn(1);
    expect(off.playing).toBe(false);
    expect(off.step).toBe(0);
  });
});
