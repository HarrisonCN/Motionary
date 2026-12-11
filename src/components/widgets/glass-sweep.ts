import { defineElement, type UsaElement } from '../base';
import { defineMoName } from './mo-name';
import { tick } from './micro-kit-16';
import { glassActionButton, type GlassActionButtonHandle } from './lg/action-button';
import { glassButton, type GlassButtonHandle } from './lg/button';
import { h, tw } from './lg/dom';
import { sweepFrom, sweepPage, type SweepFrom } from './lg/glass-sweep';
import { glassTabs, type GlassTabsHandle } from './lg/tabs';
import { hugeicon } from './lg/hugeicons';
import { demoGrid, injectLg, keepText, numIn, oneOf, ownClass, tuck } from './lg/kit';

export { sweepFrom, sweepPage, type SweepFrom, type SweepOptions } from './lg/glass-sweep';

/**
 * Liquid Glass UI's page sweep (MIT, github.com/bilalgursen/liquid-glass): a band of colour that turns the whole page.
 * While the work runs the page leans in towards the button; when it is done the new page is uncovered behind the band,
 * which bends and blurs the page as it passes and leaves its colour on the edges. It comes from a side of the screen, or
 * opens as a ring from under the button (`from="center"`). Where nothing can play (reduced motion, no WebGL, no view
 * transitions) the page just turns.
 *
 * With no label it shows the docs' first demo: a payment (`Pay now`, a GlassActionButton with `sweep`) that turns green
 * and opens a green ring over the screen. `demo="options"` is the docs' second: choose where the band comes from and
 * its four colours, then play it, with the call as it stands written under it.
 *
 * Attributes: `label` (a plain glass button that plays the sweep), `from` (top | bottom | left | right | center),
 * `palette` (kit | green | ocean | sunset | candy | mono), `colors` (four hex colours, back to front, comma separated),
 * `duration` (the work in ms when there is no `work`; 300), `icon` (a Hugeicons name), `size` (sm | md | lg | xl),
 * `material` (clear | tinted), `disabled`, `demo` (pay | options). Events: `usa:sweep` ({ waved }) when it starts,
 * `usa:change` ({ waved }) when the page should change. Property `work` (a function returning the Promise to wait on).
 * Method `sweep()`.
 */
export interface UsaGlassSweepElement extends UsaElement {
  work: (() => Promise<unknown>) | null;
  sweep(): boolean;
}

/** Sets of four, each read from the back of the band to its front; `null` is the kit's own palette. */
const SETS: { name: string; colors: string[] | null }[] = [
  { name: 'Kit', colors: null },
  { name: 'Green', colors: ['#0d4d1e', '#3fae2a', '#86d44a', '#e4f5dc'] },
  { name: 'Ocean', colors: ['#18c8ff', '#2f6bff', '#5b3dff', '#19e0c4'] },
  { name: 'Sunset', colors: ['#ffc233', '#ff7a2f', '#ff3d6e', '#b45cff'] },
  { name: 'Candy', colors: ['#ff5ac8', '#ffc233', '#30d5ff', '#8a5cff'] },
  { name: 'Mono', colors: ['#f0f0f5', '#b9bcc8', '#f0f0f5', '#8f93a3'] },
];
/** What the four fields show while the kit's palette is on: its own colours, near enough. */
const KIT = ['#35d6f2', '#2f7dff', '#5a4bff', '#9a4dff'];
/** The pay demo's wave, as its button turns: deep, vivid, light, pale. */
const GREEN = ['#009646', '#35ba00', '#8ceb5a', '#c4ff78'];
const same = (a: string[] | null, b: string[] | null) => (a && b ? a.join() === b.join() : a === b);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const FROMS = ['top', 'bottom', 'left', 'right', 'center'] as const;

type Built = { el: HTMLElement; destroy: () => void };

/** The docs' first demo: a payment whose button lands its success and opens a green ring over the screen. */
function pay(host: HTMLElement & { emit(type: string, detail?: unknown): void }): Built {
  let paid = false;
  const amount = h('p', { class: 'flex h-10 items-end text-4xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, '$48.00');
  const foot = h('p', { class: 'h-10 text-sm text-neutral-600 dark:text-neutral-400' });
  const icon = hugeicon('arrowup02');
  icon?.querySelectorAll('[stroke-width]').forEach((p) => p.setAttribute('stroke-width', '2'));
  let button: GlassActionButtonHandle;
  const back = h(
    'button',
    { type: 'button', class: 'cursor-pointer underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white' },
    'Back to the order',
  );
  const show = () => {
    amount.textContent = paid ? 'Paid' : '$48.00';
    if (paid) foot.replaceChildren(back);
    else foot.replaceChildren('Two tickets, Friday at 20:00');
  };
  back.addEventListener('click', () => {
    paid = false;
    show();
    button.reset();
  });
  button = glassActionButton({
    label: 'Pay now',
    size: 'lg',
    material: 'tinted',
    className: tw(
      'bg-neutral-900 text-white transition-colors duration-300 data-[state=success]:bg-[#30d158] data-[state=success]:text-neutral-950 dark:bg-white dark:text-neutral-900 dark:data-[state=success]:bg-[#30d158] dark:data-[state=success]:text-neutral-950',
    ),
    pendingLabel: 'Paying',
    successLabel: 'Paid',
    onAction: () => {
      host.emit('sweep', { waved: true });
      return wait(600);
    },
    icon,
    sweep: {
      from: 'center',
      colors: GREEN,
      change: () => {
        paid = true;
        show();
        host.emit('change', { waved: true });
      },
    },
  });
  show();
  // (As tall above the button as below it, so the button stays in the middle of the grid.)
  const el = h('div', { 'data-mo-lg': '', class: 'relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-6 text-center' }, demoGrid(13, 7), amount, button.el, foot);
  return { el, destroy: () => button.destroy() };
}

/** The docs' second demo: where the band comes from and its colours, then play it. */
function options(host: HTMLElement & { emit(type: string, detail?: unknown): void }): Built {
  let from: SweepFrom = 'top';
  let colors: string[] | null = SETS[2].colors;
  let turned = false;
  let turning = false;
  const tabs: GlassTabsHandle = glassTabs({
    ariaLabel: 'Where the wave comes from',
    size: 'sm',
    value: from,
    onValueChange: (v) => {
      from = v as SweepFrom;
      paint();
    },
    options: [
      { value: 'top', label: 'Top' },
      { value: 'bottom', label: 'Bottom' },
      { value: 'left', label: 'Left' },
      { value: 'right', label: 'Right' },
      { value: 'center', label: 'Button' },
    ],
  });
  const ON = tw('bg-neutral-900 text-white dark:bg-white dark:text-neutral-900');
  const OFF = tw('bg-black/[0.05] text-neutral-600 hover:text-neutral-900 dark:bg-white/[0.08] dark:text-neutral-400 dark:hover:text-white');
  const BASE = tw('h-7 rounded-full px-3 text-xs font-medium transition-colors');
  const sets = SETS.map((set) => {
    const b = h('button', { type: 'button' }, set.name) as HTMLButtonElement;
    b.addEventListener('click', () => {
      colors = set.colors;
      paint();
    });
    return { set, b };
  });
  const swatches = h('div', { class: 'flex h-9 items-center gap-2' });
  const fields = [0, 1, 2, 3].map((i) => {
    const input = h('input', {
      type: 'color',
      'aria-label': `Colour ${i + 1}`,
      class:
        'size-9 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0',
    }) as HTMLInputElement;
    input.addEventListener('input', () => {
      colors = (colors ?? KIT).map((was, j) => (j === i ? input.value : was));
      paint();
    });
    swatches.append(input);
    return input;
  });
  const page = h('p', { class: 'text-sm font-medium' }, 'Page one');
  const code = h('code', { class: 'max-w-full font-mono text-xs break-words text-neutral-600 dark:text-neutral-400' });
  let play: GlassButtonHandle;
  const paint = () => {
    for (const { set, b } of sets) {
      const on = same(colors, set.colors);
      b.setAttribute('aria-pressed', String(on));
      b.className = `${BASE} ${on ? ON : OFF}`;
    }
    (colors ?? KIT).forEach((c, i) => (fields[i].value = c));
    page.textContent = turned ? 'Page two' : 'Page one';
    play?.setLabel(turned ? 'Play it back' : 'Play');
    code.textContent = `sweepPage({ ...sweepFrom(button, '${from}'), colors: ${colors ? `['${colors.join("', '")}']` : 'null'}, work, change })`;
  };
  play = glassButton({
    size: 'lg',
    label: 'Play',
    onPress: (e) => {
      if (turning) return;
      turning = true;
      const work = wait(300);
      const change = () => {
        turning = false;
        turned = !turned;
        paint();
        host.emit('change', { waved: true });
      };
      const waved = sweepPage({ ...sweepFrom(e.currentTarget as Element, from), colors, work, change });
      host.emit('sweep', { waved });
      if (!waved) work.then(change);
    },
  });
  paint();
  // Three rows, the outer two as tall as each other: the button stays in the middle of the grid.
  const el = h(
    'div',
    { 'data-mo-lg': '', class: 'relative isolate grid h-[27rem] w-full max-w-xl grid-rows-[1fr_auto_1fr] justify-items-center text-neutral-900 dark:text-white' },
    demoGrid(13, 9),
    h(
      'div',
      { class: 'flex flex-col items-center justify-end gap-3 pb-6' },
      tabs.el,
      h('div', { role: 'group', 'aria-label': 'Colours', class: 'flex max-w-[13rem] flex-wrap justify-center gap-1 sm:max-w-none' }, ...sets.map((s) => s.b)),
      swatches,
    ),
    play.el,
    h('div', { class: 'flex flex-col items-center gap-3 px-4 pt-6 text-center' }, page, code),
  );
  return {
    el,
    destroy: () => {
      tabs.destroy();
      play.destroy();
    },
  };
}

export function defineGlassSweep(tag = 'usa-glass-sweep'): CustomElementConstructor | undefined {
  const ctor = defineElement(tag, (Base) => class GlassSweep extends Base {
    static get observedAttributes(): string[] {
      return ['label', 'from', 'palette', 'colors', 'duration', 'icon', 'size', 'material', 'disabled', 'demo'];
    }
    work: (() => Promise<unknown>) | null = null;
    private _go: (() => boolean) | null = null;
    sweep(): boolean {
      return this._go ? this._go() : false;
    }
    mount(): void {
      injectLg();
      this.onCleanup(tuck(this));
      const text = this.str('label', keepText(this));
      const demo = oneOf(this.getAttribute('demo'), ['pay', 'options', 'none'] as const, text ? 'none' : 'pay');
      let built: Built;
      if (demo === 'pay') built = pay(this);
      else if (demo === 'options') built = options(this);
      else {
        let turning = false;
        const go = (): boolean => {
          if (turning || this.flag('disabled')) return false;
          turning = true;
          tick(this, 8);
          const from = oneOf(this.getAttribute('from'), FROMS, 'top');
          const list = (this.getAttribute('colors') || '').split(/[\s,]+/).filter(Boolean);
          const named = SETS.find((s) => s.name.toLowerCase() === (this.getAttribute('palette') || '').toLowerCase());
          const colors = list.length >= 4 ? list.slice(0, 4) : (named?.colors ?? null);
          const d = numIn(this.getAttribute('duration'), 0, 30000, 300);
          const work = this.work ? Promise.resolve().then(() => this.work!()) : wait(d);
          const change = () => {
            turning = false;
            this.emit('change', { waved });
          };
          const waved = sweepPage({ ...sweepFrom(button.el, from), colors, work, change });
          this.emit('sweep', { waved });
          if (!waved) work.then(change, () => (turning = false));
          else work.catch(() => (turning = false));
          return waved;
        };
        const button = glassButton({
          label: text,
          size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'] as const, 'lg'),
          material: oneOf(this.getAttribute('material'), ['clear', 'tinted'] as const, 'clear'),
          icon: hugeicon(this.getAttribute('icon')),
          disabled: this.flag('disabled'),
          className: ownClass(this),
          onPress: () => void go(),
        });
        this._go = go;
        built = { el: button.el, destroy: () => button.destroy() };
      }
      this.append(built.el);
      this.onCleanup(() => {
        built.destroy();
        built.el.remove();
        this._go = null;
      });
    }
  });
  defineMoName(tag, ctor);
  return ctor;
}
