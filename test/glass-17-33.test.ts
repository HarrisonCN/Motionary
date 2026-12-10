import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS, glassToast, GLASS_DEMOS, mountGlassDemo } from '../src/components/widgets';
import {
  clamp, clampReel, completion, flickLanding, formatReel, lensSample, matchScore, matchesShortcut, numIn, oneOf,
  parseOptions, parseReel, placePanel, pull, rubber, searchLayers, shortcutLabel, snapMinute, stackLook, stepIndex,
  sweepColors, sweepEase, SWEEP_PALETTES, swipeDismiss, typeahead,
} from '../src/components/widgets/glass-kit-33';
import { GLASS_ICONS, glassIcon, tuck, keepChildren } from '../src/components/widgets/glass-engine-33';
import { components as cat } from '../showcase/catalog/liquid-glass-kit.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const TAGS = [
  'glass-button', 'glass-action-button', 'glass-sweep', 'glass-tabs', 'glass-badge', 'glass-slide-confirm', 'glass-card',
  'glass-slider', 'glass-switch', 'glass-checkbox', 'glass-select', 'glass-button-group', 'glass-dropdown', 'glass-popover',
  'glass-menu', 'glass-search', 'glass-input', 'glass-dialog', 'glass-accordion', 'glass-toaster', 'glass-date-reel',
];

const read = (f: string) => readFileSync(f, 'utf8');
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
const key = (el: Element, k: string, extra: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));
const flush = async () => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
};

// jsdom has no ResizeObserver; the glass measures with it.
const stubResize = () => {
  if (typeof (globalThis as any).ResizeObserver === 'undefined')
    (globalThis as any).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
};

afterEach(() => {
  glassToast.dismiss();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('17.33 liquid glass kit: helpers', () => {
  it('attribute helpers fall back to their defaults', () => {
    expect([clamp(5, 0, 3), clamp(-1, 0, 3), clamp(2, 0, 3)]).toEqual([3, 0, 2]);
    expect([numIn('12', 0, 10, 4), numIn('', 0, 10, 4), numIn(null, 0, 10, 4), numIn('x', 0, 10, 4), numIn('-3', 0, 10, 4)]).toEqual([10, 4, 4, 4, 0]);
    expect([oneOf('TOP', ['top', 'bottom'] as const, 'bottom'), oneOf('left', ['top', 'bottom'] as const, 'bottom')]).toEqual(['top', 'bottom']);
  });

  it('options: value:Label pairs, lone words, ! disables, duplicates dropped', () => {
    expect(parseOptions(' day | week:Week | !month:Month || day:Again ')).toEqual([
      { value: 'day', label: 'day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month', disabled: true },
    ]);
    expect(parseOptions(null)).toEqual([]);
  });

  it('the lens pulls the rim inward and leaves the flat face alone', () => {
    const face = lensSample(50, 30, 100, 60, 20, 12);
    expect(Math.abs(face.dx) + Math.abs(face.dy)).toBeLessThan(1e-6);
    const left = lensSample(1, 30, 100, 60, 20, 12);
    const right = lensSample(99, 30, 100, 60, 20, 12);
    expect(left.dx).toBeGreaterThan(0);
    expect(right.dx).toBeLessThan(0);
    for (const v of [left.dx, left.dy, right.dx, right.dy]) expect(Math.abs(v)).toBeLessThanOrEqual(1);
  });

  it('pull, rubber and flick landings', () => {
    expect(pull(0, 100)).toBe(0);
    expect(pull(50, 100)).toBeGreaterThan(0);
    expect(pull(50, 100)).toBeLessThan(10);
    expect(pull(-500, 100)).toBeGreaterThanOrEqual(-10);
    expect(pull(10, 0)).toBe(0);
    expect(rubber(0, 100)).toBe(0);
    expect(rubber(200, 100)).toBeLessThan(100);
    expect(rubber(-200, 100)).toBeGreaterThan(-100);
    expect(rubber(50, 100)).toBeGreaterThan(rubber(20, 100));
    expect(flickLanding(0, 0, 36)).toBe(0);
    expect(flickLanding(10, 0, 36)).toBe(0);
    expect(flickLanding(20, 0, 36)).toBe(36);
    expect(flickLanding(0, 840, 36) % 36).toBe(0);
    expect(flickLanding(0, 840, 36)).toBeGreaterThan(36);
  });

  it('a panel goes on its side, flips when the other side has more room, and stays on screen', () => {
    const anchor = { left: 100, top: 100, width: 80, height: 40 };
    expect(placePanel(anchor, 200, 100, 1000, 800, 'bottom', 'start', 8)).toEqual({ x: 100, y: 148, side: 'bottom' });
    expect(placePanel({ ...anchor, top: 740 }, 200, 100, 1000, 800, 'bottom', 'start', 8).side).toBe('top');
    expect(placePanel(anchor, 200, 100, 1000, 800, 'right', 'center', 8)).toEqual({ x: 188, y: 70, side: 'right' });
    expect(placePanel({ ...anchor, left: 960 }, 200, 100, 1000, 800, 'bottom', 'start', 8).x).toBe(792);
  });

  it('typeahead and stepping skip disabled items and wrap', () => {
    const labels = ['Apple', 'Banana', 'Blueberry', 'Cherry'];
    expect(typeahead(labels, [false, false, false, false], 0, 'b')).toBe(1);
    expect(typeahead(labels, [false, false, false, false], 1, 'b')).toBe(2);
    expect(typeahead(labels, [false, true, false, false], 0, 'b')).toBe(2);
    expect(typeahead(labels, [false, false, false, false], 0, 'z')).toBe(-1);
    expect(stepIndex([false, true, false], 0, 1)).toBe(2);
    expect(stepIndex([false, true, false], 2, 1)).toBe(0);
    expect(stepIndex([false, true, false], 2, 1, false)).toBe(2);
    expect(stepIndex([], 0, 1)).toBe(-1);
  });

  it('shortcuts read as ⌘ on Apple and Ctrl elsewhere, and match key events', () => {
    expect(shortcutLabel('Mod+Shift+R', true)).toBe('⌘⇧R');
    expect(shortcutLabel('Mod+Shift+R', false)).toBe('Ctrl+Shift+R');
    const ev = (k: string, m: Partial<KeyboardEvent> = {}) => ({ key: k, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...m });
    expect(matchesShortcut(ev('k', { metaKey: true }), 'Mod+K', true)).toBe(true);
    expect(matchesShortcut(ev('k', { ctrlKey: true }), 'Mod+K', false)).toBe(true);
    expect(matchesShortcut(ev('k', { ctrlKey: true }), 'Mod+K', true)).toBe(false);
    expect(matchesShortcut(ev('k', { metaKey: true, shiftKey: true }), 'Mod+K', true)).toBe(false);
    expect(matchesShortcut(ev('k'), '', true)).toBe(false);
  });

  it('search: prefix beats word beats anywhere; completion; ranked layers', () => {
    const notes = { value: 'notes', label: 'Notes' };
    const q4 = { value: 'q4', label: 'Plan Notes Q4' };
    const plan = { value: 'plan', label: 'Plan', description: 'the notes for next year' };
    expect([matchScore('no', notes), matchScore('no', q4), matchScore('no', plan), matchScore('zz', notes), matchScore('  ', notes)]).toEqual([3, 2, 1, 0, 0]);
    expect(completion('no', 'Notes')).toBe('tes');
    expect(completion('xo', 'Notes')).toBe('');
    expect(completion('', 'Notes')).toBe('');
    const layers = [
      { name: 'Files', items: [q4, plan] },
      { name: 'Apps', items: [notes] },
    ];
    expect(searchLayers(layers, 'no', null).map((r) => r.item.value)).toEqual(['notes', 'q4', 'plan']);
    expect(searchLayers(layers, 'no', 'Files').map((r) => r.layer)).toEqual(['Files', 'Files']);
    expect(searchLayers(layers, '', 'Apps').map((r) => r.item.value)).toEqual(['notes']);
    expect(searchLayers(layers, '', null)).toEqual([]);
    expect(searchLayers(layers, 'no', null, 1)).toHaveLength(1);
  });

  it('the toast stack steps back 10 px a toast, hides past the limit, and swipes away far or fast', () => {
    expect(stackLook(0, 3, false)).toEqual({ y: 0, scale: 1, opacity: 1 });
    expect(stackLook(1, 3, false).y).toBe(10);
    expect(stackLook(1, 3, false).scale).toBeCloseTo(0.95);
    expect(stackLook(3, 3, false).opacity).toBe(0);
    expect(stackLook(5, 3, true)).toEqual({ y: 0, scale: 1, opacity: 1 });
    expect([swipeDismiss(50, 0, 300), swipeDismiss(130, 0, 300), swipeDismiss(-10, -0.8, 300)]).toEqual([false, true, true]);
  });

  it('date reel values parse, format, snap and clamp', () => {
    const now = new Date(2026, 11, 10, 8, 0);
    expect(parseReel('2026-12-10T09:30')).toEqual({ year: 2026, month: 11, day: 10, hour: 9, minute: 30 });
    expect(parseReel('2026-02-31')).toEqual({ year: 2026, month: 1, day: 28, hour: 0, minute: 0 });
    expect(parseReel('14:05', now)).toEqual({ year: 2026, month: 11, day: 10, hour: 14, minute: 5 });
    expect([parseReel(''), parseReel('nope'), parseReel('2026-13-01')]).toEqual([null, null, null]);
    const p = { year: 2026, month: 0, day: 3, hour: 7, minute: 5 };
    expect([formatReel(p, 'datetime'), formatReel(p, 'date'), formatReel(p, 'time')]).toEqual(['2026-01-03T07:05', '2026-01-03', '07:05']);
    expect([snapMinute(7, 5), snapMinute(8, 5), snapMinute(59, 5), snapMinute(59, 30), snapMinute(7, 7)]).toEqual([5, 10, 55, 30, 7]);
    const min = parseReel('2026-01-01T00:00');
    const max = parseReel('2026-12-31T23:55');
    expect(clampReel(parseReel('2025-06-01')!, min, max)).toEqual(min);
    expect(clampReel(parseReel('2027-06-01')!, min, max)).toEqual(max);
    expect(clampReel(p, min, max)).toEqual(p);
  });

  it('sweep colours come from a palette or four colours of your own', () => {
    expect(sweepColors(null, null)).toEqual(SWEEP_PALETTES.kit);
    expect(sweepColors('OCEAN', null)).toEqual(SWEEP_PALETTES.ocean);
    expect(sweepColors('nope', null)).toEqual(SWEEP_PALETTES.kit);
    for (const pal of Object.values(SWEEP_PALETTES)) expect(pal).toHaveLength(4);
    expect([sweepEase(0), sweepEase(1)]).toEqual([0, 1]);
  });

  it('icons: every name draws an svg, unknown names draw nothing', () => {
    for (const name of Object.keys(GLASS_ICONS)) expect(glassIcon(name, 16)?.localName, name).toBe('svg');
    expect(glassIcon('no-such-icon', 16)).toBeNull();
  });

  it('tuck hides the host children while mounted and puts them back', () => {
    const host = document.createElement('div');
    host.innerHTML = 'Hello <b>world</b>';
    document.body.append(host);
    const back = tuck(host);
    const box = host.querySelector('[data-lg-kept]') as HTMLElement;
    expect(box.hidden).toBe(true);
    expect(box.textContent).toBe('Hello world');
    back();
    expect(host.innerHTML).toBe('Hello <b>world</b>');
    expect(keepChildren(host)).toHaveLength(2);
  });
});

describe('17.33 liquid glass kit: elements', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    stubResize();
    defineWidgets('17.33');
  });

  it('registers all 21 under 17.33 with mo-* and usa-* names', () => {
    for (const t of TAGS) {
      expect(Object.keys(WIDGETS['17.33']), t).toContain(`usa-${t}`);
      expect(customElements.get(`mo-${t}`), t).toBeTruthy();
      expect(customElements.get(`usa-${t}`), t).toBeTruthy();
    }
  });

  it('every element mounts, keeps its own children out of sight and cleans up', () => {
    for (const c of cat as any[]) {
      const box = document.createElement('div');
      box.innerHTML = c.usage;
      document.body.append(box);
      const els = Array.from(box.children) as HTMLElement[];
      expect(els.length, c.id).toBeGreaterThan(0);
      const built = new Map<HTMLElement, Element[]>();
      for (const el of els) {
        expect(el.localName, c.id).toBe(`mo-${c.id}`);
        const own = Array.from(el.children).filter((n) => !n.hasAttribute('data-lg-kept'));
        // (The page's toaster draws its toasts in a region of its own, so without a demo it holds nothing.)
        if (c.id !== 'glass-toaster' || el.hasAttribute('demo')) expect(own.length, c.id).toBeGreaterThan(0);
        built.set(el, own);
        for (const kept of el.querySelectorAll('[data-lg-kept]')) expect((kept as HTMLElement).hidden, c.id).toBe(true);
      }
      box.remove();
      for (const [el, own] of built) for (const n of own) expect(el.contains(n), c.id).toBe(false);
    }
  });

  it('glass button: a real button that fires usa:press and stays busy while its action runs', async () => {
    const el = mount<any>('<mo-glass-button>Play</mo-glass-button>');
    const btn = el.querySelector(':scope > button') as HTMLButtonElement;
    expect(btn.type).toBe('button');
    expect(btn.textContent).toContain('Play');
    const got = events(el, 'press');
    let done!: () => void;
    el.action = () => new Promise<void>((r) => (done = r));
    btn.click();
    expect(got).toEqual([{ label: 'Play' }]);
    expect(el.busy).toBe(true);
    btn.click();
    expect(got).toHaveLength(1);
    done();
    await flush();
    expect(el.busy).toBe(false);
  });

  it('action button: action, success, then reset', async () => {
    const el = mount<any>('<mo-glass-action-button label="Deploy"></mo-glass-action-button>');
    const got: string[] = [];
    for (const t of ['action', 'success', 'error', 'reset']) el.addEventListener(`usa:${t}`, () => got.push(t));
    el.action = () => Promise.resolve();
    await el.run();
    expect(got).toEqual(['action', 'success']);
    expect(el.state).toBe('success');
    el.reset();
    expect(el.state).toBe('idle');
    expect(got).toEqual(['action', 'success', 'reset']);
  });

  it('action button: a failing action fires usa:error', async () => {
    const el = mount<any>('<mo-glass-action-button label="Sync"></mo-glass-action-button>');
    const errs = events(el, 'error');
    el.action = () => Promise.reject(new Error('nope'));
    expect(await el.run()).toBe(false);
    expect(errs).toHaveLength(1);
    expect(el.state).toBe('error');
  });

  it('slide to confirm: a slider from 0 to 100 that rests idle', () => {
    const el = mount<any>('<mo-glass-slide-confirm label="Slide to pay" success-label="Paid"></mo-glass-slide-confirm>');
    const root = el.querySelector('[role="slider"]') as HTMLElement;
    expect(root.getAttribute('aria-valuemin')).toBe('0');
    expect(root.getAttribute('aria-valuemax')).toBe('100');
    expect(root.dataset.state).toBe('idle');
    expect(typeof el.reset).toBe('function');
  });

  it('tabs: a radio group that arrow keys move along, past a disabled option', () => {
    const el = mount<any>('<mo-glass-tabs options="a:Alpha|b:Beta|!c:Gamma|d:Delta" value="a"></mo-glass-tabs>');
    expect(el.querySelector('[role="radiogroup"]')).toBeTruthy();
    const radios = el.querySelectorAll('[role="radio"]');
    expect(radios).toHaveLength(4);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    const got = events(el, 'change');
    key(radios[0], 'ArrowRight');
    expect(got).toEqual([{ value: 'b', index: 1 }]);
    key(radios[1], 'ArrowRight');
    expect(got[1]).toEqual({ value: 'd', index: 3 });
    expect(el.value).toBe('d');
  });

  it('tabs: options can come from <option> children, which stay hidden', () => {
    const el = mount<any>('<mo-glass-tabs><option value="x">X</option><option value="y" selected>Y</option></mo-glass-tabs>');
    expect(el.querySelectorAll('[role="radio"]')).toHaveLength(2);
    expect((el.querySelector('[data-lg-kept]') as HTMLElement).hidden).toBe(true);
  });

  it('slider: a native range input that fires input while moving and change once it rests', async () => {
    const el = mount<any>('<mo-glass-slider label="Volume" value="40" step="5" name="vol"></mo-glass-slider>');
    const range = el.querySelector('input[type="range"]') as HTMLInputElement;
    expect(range.name).toBe('vol');
    expect(range.value).toBe('40');
    const input = events(el, 'input');
    const change = events(el, 'change');
    range.value = '45';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe(45);
    key(range, 'PageUp');
    expect(el.value).toBe(55);
    expect(input.map((d) => d.value)).toEqual([45, 55]);
    await new Promise((r) => setTimeout(r, 160));
    expect(change.map((d) => d.value)).toEqual([55]);
  });

  it('switch and checkbox toggle on click and report usa:change', () => {
    const sw = mount<any>('<mo-glass-switch label="Wi-Fi" checked name="wifi"></mo-glass-switch>');
    const btn = sw.querySelector('[role="switch"]') as HTMLElement;
    expect(btn.getAttribute('aria-checked')).toBe('true');
    const s = events(sw, 'change');
    btn.click();
    expect(btn.getAttribute('aria-checked')).toBe('false');
    expect(s).toEqual([{ checked: false }]);
    expect(sw.checked).toBe(false);

    const cb = mount<any>('<mo-glass-checkbox label="All"></mo-glass-checkbox>');
    const box = cb.querySelector('[role="checkbox"]') as HTMLElement;
    expect(box.getAttribute('aria-checked')).toBe('false');
    const c = events(cb, 'change');
    box.click();
    expect(box.getAttribute('aria-checked')).toBe('true');
    expect(c).toEqual([{ checked: true }]);
  });

  it('select: a combobox that opens a listbox; a picked option changes the value', async () => {
    const el = mount<any>('<mo-glass-select label="Shipping" value="standard" name="ship"><option value="standard">Standard</option><option value="express" disabled>Express</option><option value="pickup">Pick up</option></mo-glass-select>');
    const field = el.querySelector('button[role="combobox"]') as HTMLElement;
    expect(field.getAttribute('aria-haspopup')).toBe('listbox');
    expect(field.textContent).toContain('Standard');
    const list = document.getElementById(field.getAttribute('aria-controls')!)!;
    const options = list.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(3);
    expect(options[1].getAttribute('aria-disabled')).toBe('true');
    const opened = events(el, 'open');
    el.open();
    expect(field.getAttribute('aria-expanded')).toBe('true');
    await flush();
    expect(opened).toHaveLength(1);
    const got = events(el, 'change');
    (options[2] as HTMLElement).click();
    expect(got).toEqual([{ value: 'pickup', label: 'Pick up' }]);
    expect((el.querySelector('input[name="ship"]') as HTMLInputElement).value).toBe('pickup');
    el.value = 'standard';
    expect(field.textContent).toContain('Standard');
  });

  it('button group: one toolbar; a press fires usa:select and the original button still clicks', () => {
    const el = mount<any>('<mo-glass-button-group label="Edit"><button value="cut" data-icon="crop">Cut</button><hr><button data-icon="copy">Copy</button></mo-glass-button-group>');
    const bar = el.querySelector('[role="toolbar"]')!;
    expect(bar.getAttribute('aria-label')).toBe('Edit');
    const items = el.querySelectorAll('[data-glass-group-item]');
    expect(items).toHaveLength(2);
    expect(el.querySelectorAll('[role="separator"]')).toHaveLength(1);
    const original = el.querySelector('[data-lg-kept] button') as HTMLButtonElement;
    const clicked = vi.fn();
    original.addEventListener('click', clicked);
    const got = events(el, 'select');
    (items[0] as HTMLButtonElement).click();
    expect(got).toEqual([{ value: 'cut', label: 'Cut' }]);
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('dropdown and menu: a button that owns a menu of rows', () => {
    const dd = mount<any>('<mo-glass-dropdown label="Options"><button value="edit" data-shortcut="Mod+E">Edit</button><hr><button value="delete" data-destructive>Delete</button></mo-glass-dropdown>');
    const trigger = dd.querySelector('button[aria-haspopup="menu"]')!;
    expect(trigger.textContent).toContain('Options');
    const menu = mount<any>('<mo-glass-menu label="More"><button value="a">A</button><details><summary>Move to</summary><button value="b">B</button></details></mo-glass-menu>');
    expect(menu.querySelector('button[aria-haspopup="menu"]')).toBeTruthy();
    expect(typeof menu.openFrom).toBe('function');
  });

  it('popover and dialog: buttons that open a pane and give back the closing value', () => {
    const pop = mount<any>('<mo-glass-popover label="Share" heading="Share"><button data-close value="copy">Copy</button></mo-glass-popover>');
    expect(pop.querySelector('button[aria-haspopup="dialog"]')).toBeTruthy();
    expect(pop.querySelector('[role="dialog"]')).toBeTruthy();

    const dlg = mount<any>('<mo-glass-dialog label="Delete" variant="alert" heading="Delete it?" actions="cancel:Cancel|delete:Delete" destructive="delete"></mo-glass-dialog>');
    const opened = events(dlg, 'open');
    const closed = events(dlg, 'close');
    const trigger = dlg.querySelector('button[aria-haspopup="dialog"]') as HTMLButtonElement;
    const pane = document.getElementById(trigger.getAttribute('aria-controls')!)!;
    expect(pane.getAttribute('role')).toBe('alertdialog');
    dlg.show();
    expect(opened).toHaveLength(1);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    (pane.querySelector('[data-dialog-close][value="delete"]') as HTMLButtonElement).click();
    expect(closed).toEqual([{ value: 'delete' }]);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('input: checks the field, says what is wrong, and clears the mark once valid', () => {
    const el = mount<any>('<mo-glass-input type="email" required missing-message="Fill it" invalid-message="Not an email"></mo-glass-input>');
    const field = el.querySelector('input[type="email"]') as HTMLInputElement;
    const bad = events(el, 'invalid');
    expect(el.check()).toBe(false);
    expect(bad).toEqual([{ value: '', message: 'Fill it' }]);
    expect(field.getAttribute('aria-invalid')).toBe('true');
    field.value = 'a@b.co';
    expect(el.check()).toBe(true);
    expect(field.hasAttribute('aria-invalid')).toBe(false);
  });

  it('search: a combobox over the options that reports what is typed', () => {
    const el = mount<any>('<mo-glass-search placeholder="Find"><optgroup label="Apps"><option value="notes">Notes</option></optgroup><option value="x">X</option></mo-glass-search>');
    const input = el.querySelector('input[role="combobox"]') as HTMLInputElement;
    expect(input.getAttribute('aria-label')).toBe('Find');
    const got = events(el, 'input');
    input.value = 'no';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(got[got.length - 1]).toEqual({ query: 'no' });
  });

  it('accordion: <details> become buttons; one open at a time unless multiple', () => {
    const el = mount<any>('<mo-glass-accordion><details open><summary>One</summary><p>1</p></details><details><summary>Two</summary><p>2</p></details></mo-glass-accordion>');
    const heads = el.querySelectorAll('[data-glass-accordion-item] button[aria-controls]');
    expect(heads).toHaveLength(2);
    expect(heads[0].getAttribute('aria-expanded')).toBe('true');
    const got = events(el, 'toggle');
    (heads[1] as HTMLButtonElement).click();
    expect(heads[0].getAttribute('aria-expanded')).toBe('false');
    expect(heads[1].getAttribute('aria-expanded')).toBe('true');
    expect(got).toEqual([{ index: 0, open: false, value: 'item-1' }, { index: 1, open: true, value: 'item-2' }]);
    const multi = mount<any>('<mo-glass-accordion multiple><details open><summary>A</summary></details><details><summary>B</summary></details></mo-glass-accordion>');
    const mh = multi.querySelectorAll('[data-glass-accordion-item] button[aria-controls]');
    (mh[1] as HTMLButtonElement).click();
    expect([mh[0].getAttribute('aria-expanded'), mh[1].getAttribute('aria-expanded')]).toEqual(['true', 'true']);
  });

  it('toaster: glassToast adds toasts (creating a toaster when needed) and dismisses them', () => {
    const shown: any[] = [];
    document.addEventListener('usa:show', (e) => shown.push((e as CustomEvent).detail));
    const id = glassToast.success('Saved', { description: 'All synced' });
    const toaster = document.querySelector('usa-glass-toaster') as any;
    expect(toaster).toBeTruthy();
    expect(toaster.toast.toasts).toBe(glassToast.toasts);
    const [t] = glassToast.toasts();
    expect([t.id, t.type, t.title, t.description]).toEqual([id, 'success', 'Saved', 'All synced']);
    expect(shown).toContainEqual({ id });
    glassToast.update(id, { title: 'Saved again' });
    expect(glassToast.toasts()).toHaveLength(1);
    expect(glassToast.toasts()[0].title).toBe('Saved again');
    const gone = events(toaster, 'dismiss');
    glassToast.dismiss(id);
    expect(gone).toEqual([{ id }]);
    expect(glassToast.toasts()).toHaveLength(0);
  });

  it('date reel: spinbuttons for each part, a value and a hidden input', () => {
    const el = mount<any>('<mo-glass-date-reel value="2026-12-10T09:30" name="when" hour-cycle="24" locale="en-GB" quick="none" intro="false"></mo-glass-date-reel>');
    expect(el.querySelectorAll('[role="spinbutton"]').length).toBeGreaterThanOrEqual(5);
    expect(el.value).toBe('2026-12-10T09:30');
    expect((el.querySelector('input[name="when"]') as HTMLInputElement).value).toBe('2026-12-10T09:30');
  });

  it('badge and card: the word is read once; the card keeps what you put in it', () => {
    const badge = mount<any>('<mo-glass-badge text="New"></mo-glass-badge>');
    expect(badge.querySelector('[class~="mo:sr-only"]')!.textContent).toBe('New');
    const card = mount<any>('<mo-glass-card><h3>Title</h3></mo-glass-card>');
    const h3 = card.querySelector('h3')!;
    expect(h3.parentElement).not.toBe(card);
    expect(h3.textContent).toBe('Title');
    card.remove();
    expect(card.querySelector(':scope > h3')!.textContent).toBe('Title');
  });
});

describe('17.33 liquid glass kit: catalog, demo page and docs', () => {
  it('is in the catalog and the component store, credits its source and has a demo page and docs', () => {
    expect((cat as any[]).map((c) => c.id)).toEqual(TAGS);
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.33');
      expect(c.entry).toBe('widgets');
      expect(c.inspiration[0].url).toBe('https://liquidglass.onemorethink.dev/docs');
      expect(c.inspiration[0].site).toBe('liquidglass.onemorethink.dev');
      expect((RELEASE_COMPONENTS as any[]).some((r) => r.id === c.id), c.id).toBe(true);
      expect(read(`docs/components/usa-${c.id}.md`)).toContain(`mo-${c.id}`);
    }
    const page = read('showcase/glass.html');
    expect(page).toContain('mountGlassDemo');
    const shown = [...page.matchAll(/"(?:demo|hero)":"([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(new Set(shown)).toEqual(new Set(Object.keys(GLASS_DEMOS)));
    expect(page).toContain("defineWidgets('17.33')");
    expect(page).toContain('https://liquidglass.onemorethink.dev/docs');
    for (const a of page.match(/<a href="https:[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    const doc = read('docs/liquid-glass-kit.md');
    expect(doc).toContain('https://liquidglass.onemorethink.dev/docs');
    expect(doc).toContain('MIT');
    expect(doc).toContain('bilalgursen');
    expect(doc).toContain('mountGlassDemo');
    for (const t of TAGS) expect(doc, t).toContain(`<mo-${t}>`);
    expect(read('CHANGELOG.md')).toContain('Liquid glass kit: 21 new widgets');
    expect(read('skills/motionary/SKILL.md')).toContain('glassToast');
  });

  it('uses only icon names the kit draws', () => {
    const page = read('showcase/glass.html') + (cat as any[]).map((c) => c.usage).join('');
    const names = [...page.matchAll(/(?:data-icon|icon|start-icon|end-icon|button-icon)="([a-z]+)"/g)].map((m) => m[1]);
    const lists = [...page.matchAll(/icons="([a-z|]+)"/g)].flatMap((m) => m[1].split('|'));
    for (const n of [...names, ...lists]) expect(GLASS_ICONS[n], n).toBeTruthy();
  });
});

describe('17.33 liquid glass kit: the docs demos', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    stubResize();
    defineWidgets('17.33');
  });

  it('has every demo from the Liquid Glass docs', () => {
    expect(Object.keys(GLASS_DEMOS)).toHaveLength(54);
    for (const n of ['button-clear', 'range-slider', 'switch', 'checkbox', 'menu-sides', 'toast-custom', 'date-reel-basic']) expect(GLASS_DEMOS[n], n).toBeTypeOf('function');
  });

  it('an unknown demo mounts nothing', () => {
    const host = document.createElement('div');
    expect(mountGlassDemo(host, 'no-such-demo')).toBeNull();
    expect(host.childElementCount).toBe(0);
  });

  it('every demo mounts into its host and cleans up', () => {
    for (const name of Object.keys(GLASS_DEMOS)) {
      const host = document.createElement('div');
      document.body.append(host);
      const off = mountGlassDemo(host, name);
      expect(off, name).toBeTypeOf('function');
      expect(host.childElementCount, name).toBeGreaterThan(0);
      off!();
      expect(host.childElementCount, name).toBe(0);
      host.remove();
    }
  });
});
