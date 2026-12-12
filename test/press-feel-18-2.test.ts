import { afterEach, describe, expect, it, vi } from 'vitest';
import { installComponentMocks, anims, mount, tick } from './components-setup';
import { springEasing } from '../src/components/physics/spring';
import { PRESS_FEEL_SINK_MS, PRESS_FEEL_SPRING, PRESS_FEEL_ATTR } from '../src/components/physics/press-feel';
import { defineTabs } from '../src/components/ui/tabs';
import { defineFab } from '../src/components/ui/fab';
import { defineNavbar } from '../src/components/ui/navbar';
import { defineMenu } from '../src/components/widgets/menu';
import { defineFilterChips } from '../src/components/widgets/filter-chips';
import { defineExpandCards } from '../src/components/widgets/expand-cards';
import { defineCard } from '../src/components/cards/card';

// 18.2 "Press feel II: cards, navigation and menus": the pressable parts sink a little while held and settle on
// spring.alive; a cancelled pointer (dragged out) does not land; `data-mo-era="17"` is unchanged; reduced motion is still.

const define = () => {
  defineTabs();
  defineFab();
  defineNavbar();
  defineMenu();
  defineFilterChips();
  defineExpandCards();
  defineCard();
};
const fire = (el: Element, type: string) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10 });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
const pressAnims = (part: Element) => anims.filter((a) => a.el === part && a.keyframes.length === 2 && a.keyframes.every((k) => k.scale === '1' || (typeof k.scale === 'string' && Number(k.scale) < 1)));
const alive = springEasing(PRESS_FEEL_SPRING);

interface Case {
  name: string;
  html: string;
  part: (el: HTMLElement) => Element;
}
const CASES: Case[] = [
  { name: 'usa-tabs', html: '<usa-tabs><div><button data-tab>One</button><button data-tab>Two</button></div><div data-panel>a</div><div data-panel>b</div></usa-tabs>', part: (el) => el.querySelectorAll('[data-tab]')[1] },
  { name: 'usa-filter-chips', html: '<usa-filter-chips options="a,b"></usa-filter-chips>', part: (el) => el.querySelectorAll('.usa-fchip')[1] },
  { name: 'usa-expand-cards', html: '<usa-expand-cards><div data-title="A">a</div><div data-title="B">b</div></usa-expand-cards>', part: (el) => el.querySelectorAll('.usa-xc-head')[1] },
  { name: 'usa-menu', html: '<usa-menu><button>Menu</button><button>Open</button><button>Save</button></usa-menu>', part: (el) => el.querySelectorAll('[role="menuitem"]')[1] },
  { name: 'usa-fab', html: '<usa-fab><button>+</button><button>A</button></usa-fab>', part: (el) => el.querySelector('.usa-fab-main')! },
  { name: 'usa-navbar', html: '<usa-navbar><a href="#a">Home</a></usa-navbar>', part: (el) => el.querySelector('a')! },
  { name: 'usa-card (expand)', html: '<usa-card effect="expand"><p>Card</p><div data-detail>more</div></usa-card>', part: (el) => el },
  { name: 'usa-card (click flip)', html: '<usa-card effect="flip" trigger="click"><div data-front>f</div><div data-back>b</div></usa-card>', part: (el) => el },
];

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-mo-era');
  vi.restoreAllMocks();
});

describe.each(CASES)('18.2 press feel on <$name>', ({ html, part }) => {
  const setup = (opts?: { reducedMotion: boolean }) => {
    installComponentMocks(opts);
    define();
    const el = mount<HTMLElement>(html);
    return { el, p: part(el) };
  };

  it('a pointer press sinks while held, then settles on spring.alive', async () => {
    const { p } = setup();
    expect(p).toBeTruthy();
    fire(p, 'pointerdown');
    const [dip] = pressAnims(p);
    expect(dip).toBeTruthy();
    expect(dip.keyframes[0]).toEqual({ scale: '1' });
    expect(Number(dip.keyframes[1].scale)).toBeLessThan(1);
    expect(Number(dip.keyframes[1].scale)).toBeGreaterThan(0.9);
    expect(dip.timing).toMatchObject({ duration: PRESS_FEEL_SINK_MS, easing: 'ease-in' });
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(true);
    fire(p, 'pointerup');
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
    dip.finish();
    await tick();
    const settle = pressAnims(p)[1];
    expect(settle).toBeTruthy();
    expect(settle.keyframes[1]).toEqual({ scale: '1' });
    expect(settle.timing).toMatchObject({ easing: alive.easing, duration: alive.duration });
  });

  it('a pointer dragged out (cancelled) eases back and does not land', async () => {
    const { p } = setup();
    fire(p, 'pointerdown');
    fire(p, 'pointerleave');
    await tick();
    const back = pressAnims(p)[1];
    expect(back?.timing.easing).toBe('ease-out');
    expect(pressAnims(p).some((a) => a.timing.easing === alive.easing)).toBe(false);
  });

  it('reduced motion: nothing moves', async () => {
    const { p } = setup({ reducedMotion: true });
    fire(p, 'pointerdown');
    fire(p, 'pointerup');
    await tick();
    expect(pressAnims(p)).toHaveLength(0);
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
  });

  it('data-mo-era="17" keeps the 17 behaviour: no press animation', async () => {
    document.documentElement.setAttribute('data-mo-era', '17');
    const { p } = setup();
    fire(p, 'pointerdown');
    fire(p, 'pointerup');
    await tick();
    expect(pressAnims(p)).toHaveLength(0);
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
  });
});

describe('18.2 press feel: details', () => {
  it('a card with only hover effects does not sink', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-card effect="lift"><p>x</p></usa-card>');
    fire(el, 'pointerdown');
    expect(pressAnims(el)).toHaveLength(0);
  });
  it('a button inside a pressable card is left to itself', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-card effect="expand"><button id="b">Buy</button></usa-card>');
    fire(el.querySelector('#b')!, 'pointerdown');
    expect(pressAnims(el)).toHaveLength(0);
  });
  it('fab actions only sink once the fab is open', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement & { open: boolean }>('<usa-fab><button>+</button><button id="a">A</button></usa-fab>');
    const a = el.querySelector('#a')!;
    fire(a, 'pointerdown');
    expect(pressAnims(a)).toHaveLength(0);
    fire(a, 'pointerup');
    el.open = true;
    fire(a, 'pointerdown');
    expect(pressAnims(a)).toHaveLength(1);
  });
  it('behaviour is the same in both eras (visual only): tabs still select', () => {
    for (const era of ['18', '17']) {
      installComponentMocks();
      define();
      document.documentElement.setAttribute('data-mo-era', era);
      const el = mount<HTMLElement & { selected: number }>('<usa-tabs><div><button data-tab>One</button><button data-tab>Two</button></div><div data-panel>a</div><div data-panel>b</div></usa-tabs>');
      const t = el.querySelectorAll<HTMLElement>('[data-tab]')[1];
      fire(t, 'pointerdown');
      fire(t, 'pointerup');
      t.click();
      expect(el.selected).toBe(1);
      document.body.replaceChildren();
    }
  });
});
