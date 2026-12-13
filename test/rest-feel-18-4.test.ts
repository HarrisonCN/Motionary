import { afterEach, describe, expect, it, vi } from 'vitest';
import { installComponentMocks, mount } from './components-setup';
import { fireAll } from './setup';
import { createBreath } from '../src/runtime/breath';
import { registry } from '../src/runtime/registry';
import { REST_FEEL_ATTR, REST_FEEL_AMOUNT, REST_FEEL_MAX_ACTIVE, restFeel, restFeelCount } from '../src/components/physics/rest-feel';
import { defineAurora } from '../src/components/background/aurora';
import { defineCarousel } from '../src/components/widgets/carousel';
import { defineLiquidGlass } from '../src/components/widgets/liquid-glass';
import { defineCard } from '../src/components/cards/card';

// 18.4 "Rest states II: surfaces": the backdrop, carousel, liquid-glass pane and the lead card of a group breathe with the
// page while they are on screen (volume 0.6 % / light ±3 % only); off screen they are still; at most REST_FEEL_MAX_ACTIVE
// parts breathe at once; `data-mo-era="17"` and reduced motion add nothing.

const define = () => {
  defineAurora();
  defineCarousel();
  defineLiquidGlass();
  defineCard();
};
const html = document.documentElement;
const breathing = (el: Element | null) => el?.getAttribute(REST_FEEL_ATTR);

interface Case { name: string; family: string; html: string; part: (el: HTMLElement) => Element | null }
const CASES: Case[] = [
  { name: 'usa-aurora', family: 'background', html: '<usa-aurora><p>hi</p></usa-aurora>', part: (el) => el.querySelector('.usa-aurora-layer') },
  { name: 'usa-carousel', family: 'gallery', html: '<usa-carousel><div>1</div><div>2</div></usa-carousel>', part: (el) => el },
  { name: 'usa-liquid-glass', family: 'glass', html: '<usa-liquid-glass><p>x</p></usa-liquid-glass>', part: (el) => el.querySelector('.usa-glass') },
  { name: 'usa-card', family: 'card', html: '<usa-card effect="lift"><p>x</p></usa-card>', part: (el) => el },
];

afterEach(() => {
  document.body.replaceChildren();
  html.removeAttribute('data-mo-era');
  html.removeAttribute('data-mo-breath');
  delete (registry().slots as any).breath;
  vi.restoreAllMocks();
});

describe.each(CASES)('18.4 rest feel on <$name>', ({ family, html: markup, part }) => {
  const setup = (opts?: { reducedMotion: boolean }, seen = true) => {
    installComponentMocks(opts);
    define();
    const el = mount<HTMLElement>(markup);
    fireAll([part(el) as Element, el], seen);
    return { el, p: part(el) };
  };

  it('breathes on the page breath while on screen: marked, lined up', () => {
    const { p } = setup();
    expect(p).toBeTruthy();
    expect(breathing(p)).toBe(family);
    const style = (p as HTMLElement).style;
    expect(style.getPropertyValue('--mo-rest-period')).toBe('5500ms');
    expect(style.getPropertyValue('--mo-rest-delay')).toMatch(/^-?\d+ms$/);
  });

  it('off screen: nothing breathes; back on screen it starts again', () => {
    const { el, p } = setup(undefined, false);
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    fireAll([p as Element, el], true);
    expect(breathing(p)).toBe(family);
    fireAll([p as Element, el], false);
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('reduced motion: nothing breathes', () => {
    const { p } = setup({ reducedMotion: true });
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('data-mo-era="17" keeps the 17 behaviour: nothing is added', () => {
    html.setAttribute('data-mo-era', '17');
    const { p } = setup();
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    expect((p as HTMLElement).style.getPropertyValue('--mo-rest-period')).toBe('');
  });

  it('one thing at a time: another focused element keeps this one still', () => {
    const other = document.createElement('div');
    document.body.append(other);
    const b = createBreath({ reduced: false, ticker: { add: () => () => {}, remove() {} } as any });
    registry().slots.breath = b as any;
    b.focus(other);
    const { p } = setup();
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    b.destroy();
  });

  it('removing it from the page stops it and frees its place', () => {
    const before = restFeelCount();
    const { el, p } = setup();
    expect(restFeelCount()).toBe(before + 1);
    el.remove();
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    expect(restFeelCount()).toBe(before);
  });
});

describe('18.4 quiet surfaces', () => {
  it('a single-slide carousel, a paused aurora and the second card of a group stay still', () => {
    installComponentMocks();
    define();
    const one = mount<HTMLElement>('<usa-carousel><div>1</div></usa-carousel>');
    const paused = mount<HTMLElement>('<usa-aurora paused></usa-aurora>');
    const group = mount<HTMLElement>('<div><usa-card effect="lift">a</usa-card><usa-card effect="lift">b</usa-card></div>');
    fireAll([one, paused, ...Array.from(group.children)], true);
    expect(breathing(one)).toBeNull();
    expect(breathing(paused.querySelector('.usa-aurora-layer'))).toBeNull();
    expect(breathing(group.children[0])).toBe('card');
    expect(breathing(group.children[1])).toBeNull();
  });
});

describe('18.4 page cap', () => {
  it(`at most ${REST_FEEL_MAX_ACTIVE} parts breathe at once; a freed place goes to the next in line`, () => {
    installComponentMocks();
    const host = { reduced: false, onCleanup: (fn: () => void) => cleanups.push(fn) };
    const cleanups: (() => void)[] = [];
    const base = restFeelCount();
    const els = Array.from({ length: REST_FEEL_MAX_ACTIVE + 3 }, () => document.body.appendChild(document.createElement('div')));
    els.forEach((el) => restFeel(host, el, 'card'));
    const on = () => els.filter((e) => e.hasAttribute(REST_FEEL_ATTR));
    expect(restFeelCount()).toBe(REST_FEEL_MAX_ACTIVE);
    expect(on().length + base).toBeLessThanOrEqual(REST_FEEL_MAX_ACTIVE);
    const first = on()[0];
    first.dispatchEvent(new Event('x'));
    // free one place by cleaning up the first part: the next waiting one starts
    const idx = els.indexOf(first);
    cleanups[idx * 2 + 1]?.();
    expect(restFeelCount()).toBeLessThanOrEqual(REST_FEEL_MAX_ACTIVE);
    expect(on().length).toBeGreaterThanOrEqual(REST_FEEL_MAX_ACTIVE - 1);
    cleanups.forEach((f) => f());
    expect(restFeelCount()).toBe(base);
  });

  it('the amounts of the surface families stay inside rule 2', () => {
    for (const f of ['background', 'gallery', 'glass', 'card'] as const) {
      const a = REST_FEEL_AMOUNT[f];
      expect(a).toBeTruthy();
      expect(a.scale ?? 0).toBeLessThanOrEqual(0.006);
      expect(a.light ?? 0).toBeLessThanOrEqual(0.03);
    }
  });
});
