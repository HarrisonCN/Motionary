import { f as defineElement } from '../chunks/base-CyfWSCZg.js';
import { d as defineMoName } from '../chunks/mo-name-BW3k-KHu.js';
import { t as tick } from '../chunks/micro-kit-16-CRhlGtE0.js';
import { a as sweepPage, s as sweepFrom, g as glassActionButton } from '../chunks/action-button-BNd_7hhT.js';
import { g as glassButton } from '../chunks/button-CzOSZDDg.js';
import { B as injectLg, D as tuck, J as keepText, E as oneOf, I as ownClass, y as hugeicon, N as numIn, h, t as tw, z as demoGrid } from '../chunks/kit-CSMalWas.js';
import { g as glassTabs } from '../chunks/tabs-Br8te935.js';

/** Sets of four, each read from the back of the band to its front; `null` is the kit's own palette. */
const SETS = [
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
const same = (a, b) => (a && b ? a.join() === b.join() : a === b);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const FROMS = ['top', 'bottom', 'left', 'right', 'center'];
/** The docs' first demo: a payment whose button lands its success and opens a green ring over the screen. */
function pay(host) {
    let paid = false;
    const amount = h('p', { class: 'flex h-10 items-end text-4xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, '$48.00');
    const foot = h('p', { class: 'h-10 text-sm text-neutral-600 dark:text-neutral-400' });
    const icon = hugeicon('arrowup02');
    icon?.querySelectorAll('[stroke-width]').forEach((p) => p.setAttribute('stroke-width', '2'));
    let button;
    const back = h('button', { type: 'button', class: 'cursor-pointer underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white' }, 'Back to the order');
    const show = () => {
        amount.textContent = paid ? 'Paid' : '$48.00';
        if (paid)
            foot.replaceChildren(back);
        else
            foot.replaceChildren('Two tickets, Friday at 20:00');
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
        className: tw('bg-neutral-900 text-white transition-colors duration-300 data-[state=success]:bg-[#30d158] data-[state=success]:text-neutral-950 dark:bg-white dark:text-neutral-900 dark:data-[state=success]:bg-[#30d158] dark:data-[state=success]:text-neutral-950'),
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
function options(host) {
    let from = 'top';
    let colors = SETS[2].colors;
    let turned = false;
    let turning = false;
    const tabs = glassTabs({
        ariaLabel: 'Where the wave comes from',
        size: 'sm',
        value: from,
        onValueChange: (v) => {
            from = v;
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
        const b = h('button', { type: 'button' }, set.name);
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
            class: 'size-9 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0',
        });
        input.addEventListener('input', () => {
            colors = (colors ?? KIT).map((was, j) => (j === i ? input.value : was));
            paint();
        });
        swatches.append(input);
        return input;
    });
    const page = h('p', { class: 'text-sm font-medium' }, 'Page one');
    const code = h('code', { class: 'max-w-full font-mono text-xs break-words text-neutral-600 dark:text-neutral-400' });
    let play;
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
            if (turning)
                return;
            turning = true;
            const work = wait(300);
            const change = () => {
                turning = false;
                turned = !turned;
                paint();
                host.emit('change', { waved: true });
            };
            const waved = sweepPage({ ...sweepFrom(e.currentTarget, from), colors, work, change });
            host.emit('sweep', { waved });
            if (!waved)
                work.then(change);
        },
    });
    paint();
    // Three rows, the outer two as tall as each other: the button stays in the middle of the grid.
    const el = h('div', { 'data-mo-lg': '', class: 'relative isolate grid h-[27rem] w-full max-w-xl grid-rows-[1fr_auto_1fr] justify-items-center text-neutral-900 dark:text-white' }, demoGrid(13, 9), h('div', { class: 'flex flex-col items-center justify-end gap-3 pb-6' }, tabs.el, h('div', { role: 'group', 'aria-label': 'Colours', class: 'flex max-w-[13rem] flex-wrap justify-center gap-1 sm:max-w-none' }, ...sets.map((s) => s.b)), swatches), play.el, h('div', { class: 'flex flex-col items-center gap-3 px-4 pt-6 text-center' }, page, code));
    return {
        el,
        destroy: () => {
            tabs.destroy();
            play.destroy();
        },
    };
}
function defineGlassSweep(tag = 'usa-glass-sweep') {
    const ctor = defineElement(tag, (Base) => class GlassSweep extends Base {
        constructor() {
            super(...arguments);
            this.work = null;
            this._go = null;
        }
        static get observedAttributes() {
            return ['label', 'from', 'palette', 'colors', 'duration', 'icon', 'size', 'material', 'disabled', 'demo'];
        }
        sweep() {
            return this._go ? this._go() : false;
        }
        mount() {
            injectLg();
            this.onCleanup(tuck(this));
            const text = this.str('label', keepText(this));
            const demo = oneOf(this.getAttribute('demo'), ['pay', 'options', 'none'], text ? 'none' : 'pay');
            let built;
            if (demo === 'pay')
                built = pay(this);
            else if (demo === 'options')
                built = options(this);
            else {
                let turning = false;
                const go = () => {
                    if (turning || this.flag('disabled'))
                        return false;
                    turning = true;
                    tick(this, 8);
                    const from = oneOf(this.getAttribute('from'), FROMS, 'top');
                    const list = (this.getAttribute('colors') || '').split(/[\s,]+/).filter(Boolean);
                    const named = SETS.find((s) => s.name.toLowerCase() === (this.getAttribute('palette') || '').toLowerCase());
                    const colors = list.length >= 4 ? list.slice(0, 4) : (named?.colors ?? null);
                    const d = numIn(this.getAttribute('duration'), 0, 30000, 300);
                    const work = this.work ? Promise.resolve().then(() => this.work()) : wait(d);
                    const change = () => {
                        turning = false;
                        this.emit('change', { waved });
                    };
                    const waved = sweepPage({ ...sweepFrom(button.el, from), colors, work, change });
                    this.emit('sweep', { waved });
                    if (!waved)
                        work.then(change, () => (turning = false));
                    else
                        work.catch(() => (turning = false));
                    return waved;
                };
                const button = glassButton({
                    label: text,
                    size: oneOf(this.getAttribute('size'), ['sm', 'md', 'lg', 'xl'], 'lg'),
                    material: oneOf(this.getAttribute('material'), ['clear', 'tinted'], 'clear'),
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

export { defineGlassSweep };
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.32.0/dist/widgets/glass-sweep.js.map