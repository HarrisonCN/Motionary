import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets } from '../src/components/widgets';
import {
  BREATHE_ATTR, BREATH_CSS, GLASS_BREATH, breathPref, glassAlignDelay, glassBreath, glassBreathDepth, glassBreather, pickBreather,
} from '../src/components/widgets/lg/breath';
import { alignDelay, BREATH_DEFAULTS } from '../src/runtime/breath';
import { registry } from '../src/runtime/registry';
import { installComponentMocks } from './components-setup';

const read = (f: string) => readFileSync(f, 'utf8');
const settle = () => new Promise<void>((r) => queueMicrotask(() => queueMicrotask(r)));
const el = (tag = 'div') => document.createElement(tag);
// jsdom has no ResizeObserver; the glass measures with it.
const stubResize = () => {
  if (typeof (globalThis as any).ResizeObserver === 'undefined')
    (globalThis as any).ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
};

describe('glass breath: maths', () => {
  it('copies the page breath defaults', () => {
    expect(GLASS_BREATH.period).toBe(BREATH_DEFAULTS.period);
    expect(GLASS_BREATH.inhale).toBe(BREATH_DEFAULTS.inhale);
    expect(GLASS_BREATH.restDepth).toBe(BREATH_DEFAULTS.restDepth);
    expect(GLASS_BREATH.scale).toBe(0.006);
  });
  it('lines up with the runtime alignDelay', () => {
    for (const t of [0, 1, 2750, 5500, 12345.6, -300]) expect(glassAlignDelay(t)).toBeCloseTo(alignDelay(t), 6);
    expect(glassAlignDelay(Number.NaN)).toBe(0);
  });
  it('reads the breath attribute and the page state', () => {
    expect(breathPref('page')).toBe('page');
    expect(breathPref(' OFF ')).toBe('off');
    expect(breathPref('x')).toBe('auto');
    expect(breathPref(null)).toBe('auto');
    expect(glassBreathDepth('wake')).toBe(1);
    expect(glassBreathDepth(null)).toBe(1);
    expect(glassBreathDepth('rest')).toBe(0.5);
    expect(glassBreathDepth('sleep')).toBe(0);
    expect(glassBreathDepth('still')).toBe(0);
  });
});

describe('glass breath: one at a time', () => {
  const a = el(), b = el(), c = el();
  const list = [
    { el: a, pref: 'auto' as const, surface: false },
    { el: b, pref: 'auto' as const, surface: true },
    { el: c, pref: 'page' as const, surface: false },
  ];
  it('nothing breathes in the 17 era unless asked', () => {
    expect(pickBreather(list.slice(0, 2), { era: '17', reduced: false, depth: 1 })).toBeNull();
  });
  it('a breath="page" host comes first, then the first surface in the 18 era', () => {
    expect(pickBreather(list, { era: '17', reduced: false, depth: 1 })).toBe(c);
    expect(pickBreather(list.slice(0, 2), { era: '18', reduced: false, depth: 1 })).toBe(b);
  });
  it('the page breath focus wins, but never over breath="off"', () => {
    expect(pickBreather(list, { era: '18', reduced: false, depth: 1, focused: a })).toBe(a);
    const off = [{ el: a, pref: 'off' as const, surface: true }, ...list.slice(1)];
    expect(pickBreather(off, { era: '18', reduced: false, depth: 1, focused: a })).toBe(c);
  });
  it('reduced motion and a sleeping page: none', () => {
    expect(pickBreather(list, { era: '18', reduced: true, depth: 1 })).toBeNull();
    expect(pickBreather(list, { era: '18', reduced: false, depth: 0 })).toBeNull();
  });
});

describe('glass breath: on the page', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: false });
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-mo-era');
    document.documentElement.removeAttribute('data-mo-breath');
    delete (registry().slots as Record<string, unknown>).breath;
  });
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-mo-era');
    document.documentElement.removeAttribute('data-mo-breath');
  });

  it('the 18 era lets the first card breathe, aligned to the shared phase', async () => {
    const one = document.body.appendChild(el('usa-glass-card'));
    const two = document.body.appendChild(el('usa-glass-card'));
    const offs = [glassBreath(one), glassBreath(two)];
    await settle();
    expect(glassBreather()).toBeNull();
    document.documentElement.setAttribute('data-mo-era', '18');
    await settle();
    expect(glassBreather()).toBe(one);
    expect(one.hasAttribute(BREATHE_ATTR)).toBe(true);
    expect(two.hasAttribute(BREATHE_ATTR)).toBe(false);
    expect(one.style.getPropertyValue('--mo-breath-period')).toBe('5500ms');
    expect(one.style.getPropertyValue('--mo-breath-delay')).toMatch(/^-?\d+ms$/);
    document.documentElement.setAttribute('data-mo-breath', 'rest');
    await settle();
    expect(one.style.getPropertyValue('--mo-lg-breath-depth')).toBe('0.5');
    document.documentElement.setAttribute('data-mo-breath', 'sleep');
    await settle();
    expect(glassBreather()).toBeNull();
    expect(one.hasAttribute(BREATHE_ATTR)).toBe(false);
    offs.forEach((f) => f());
  });

  it('breath="page" moves the breath; cleanup hands it on', async () => {
    const card = document.body.appendChild(el('usa-glass-card'));
    const btn = document.body.appendChild(el('usa-glass-button'));
    document.documentElement.setAttribute('data-mo-era', '18');
    const offCard = glassBreath(card), offBtn = glassBreath(btn);
    await settle();
    expect(glassBreather()).toBe(card);
    btn.setAttribute('breath', 'page');
    await settle();
    expect(glassBreather()).toBe(btn);
    expect(card.hasAttribute(BREATHE_ATTR)).toBe(false);
    offBtn();
    await settle();
    expect(btn.hasAttribute(BREATHE_ATTR)).toBe(false);
    expect(glassBreather()).toBe(card);
    offCard();
    expect(glassBreather()).toBeNull();
    expect(card.hasAttribute(BREATHE_ATTR)).toBe(false);
  });

  it('follows the page breath: its focus and its align()', async () => {
    const card = document.body.appendChild(el('usa-glass-card'));
    const btn = document.body.appendChild(el('usa-glass-button'));
    const aligned: Element[] = [];
    (registry().slots as Record<string, unknown>).breath = {
      sync: true,
      focused: btn,
      align: (e: HTMLElement) => {
        aligned.push(e);
        e.style.setProperty('--mo-breath-period', '7000ms');
        e.style.setProperty('--mo-breath-delay', '-100ms');
      },
    };
    const offs = [glassBreath(card), glassBreath(btn)];
    await settle();
    expect(glassBreather()).toBe(btn);
    expect(aligned).toEqual([btn]);
    expect(btn.style.getPropertyValue('--mo-breath-period')).toBe('7000ms');
    offs.forEach((f) => f());
    delete (registry().slots as Record<string, unknown>).breath;
  });

  it('reduced motion keeps every glass still', async () => {
    installComponentMocks({ reducedMotion: true });
    document.documentElement.setAttribute('data-mo-era', '18');
    const card = document.body.appendChild(el('usa-glass-card'));
    const off = glassBreath(card);
    await settle();
    expect(glassBreather()).toBeNull();
    off();
  });

  it('the glass elements take part; popups and the toaster do not', async () => {
    stubResize();
    defineWidgets('17.33');
    document.documentElement.setAttribute('data-mo-era', '18');
    const box = document.body.appendChild(el());
    box.innerHTML = '<usa-glass-dialog></usa-glass-dialog><usa-glass-card>Hi</usa-glass-card>';
    await settle();
    expect(glassBreather()).toBe(box.querySelector('usa-glass-card'));
    box.remove();
    await settle();
    expect(glassBreather()).toBeNull();
    for (const f of ['card', 'button', 'action-button', 'badge', 'switch', 'checkbox', 'slider', 'tabs', 'button-group', 'slide-confirm', 'input', 'accordion', 'date-reel']) {
      expect(read(`src/components/widgets/glass-${f}.ts`)).toContain('glassBreath(this)');
    }
    for (const f of ['dialog', 'popover', 'select', 'dropdown', 'menu', 'search', 'toaster', 'sweep']) {
      expect(read(`src/components/widgets/glass-${f}.ts`)).not.toContain('glassBreath(');
    }
  });

  it('the CSS moves only volume and light, and stops for sleep and reduced motion', () => {
    expect(BREATH_CSS).toContain('transform:scale(calc(1 + 0.006');
    expect(BREATH_CSS).not.toMatch(/(^|[;{])filter:/);
    expect(BREATH_CSS).toContain('[data-mo-breath=sleep]');
    expect(BREATH_CSS).toContain('prefers-reduced-motion:reduce');
    expect(read('docs/liquid-glass-kit.md')).toContain('breath="page"');
  });
});
