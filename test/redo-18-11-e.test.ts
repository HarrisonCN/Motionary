import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { dockSpring, dockHop } from '../src/components/widgets/dock';
import { atcSpring } from '../src/components/widgets/add-to-cart';
import { rxSpring } from '../src/components/widgets/reactions';

// 18.11 redo, fifth batch, to "The bar" (docs/design-spec.md): <usa-dock>, <usa-add-to-cart> and <usa-reactions>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo e: the motion curves', () => {
  it('the springs start at 0, pass 1 a little and end exactly at 1', () => {
    for (const k of [atcSpring(), rxSpring()]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeGreaterThan(1);
      expect(Math.max(...k)).toBeLessThan(1.35);
    }
  });
  it('the dock size follows its target on a stiff spring and settles', () => {
    let x = 1, v = 0;
    [x, v] = dockSpring(x, v, 1.9, 16);
    expect(x).toBeGreaterThan(1);
    expect(x).toBeLessThan(1.9);
    for (let i = 0; i < 40; i++) [x, v] = dockSpring(x, v, 1.9, 16);
    expect(Math.abs(x - 1.9)).toBeLessThan(0.002);
    expect(dockSpring(1, 0, 2, 1000)[0]).toBe(dockSpring(1, 0, 2, 64)[0]);
  });
  it('the hop rises, lands with a squash, hops lower and ends at rest', () => {
    const h = dockHop();
    expect(h[0]).toEqual([0, 0]);
    expect(h[h.length - 1]).toEqual([0, 0]);
    const lifts = h.map(([l]) => l), squash = h.map(([, s]) => s);
    expect(Math.max(...lifts)).toBeCloseTo(1, 1);
    expect(Math.max(...squash)).toBeGreaterThan(0.8);
    const second = Math.max(...lifts.slice(Math.ceil(h.length * 0.58)));
    expect(second).toBeGreaterThan(0.2);
    expect(second).toBeLessThan(0.5);
  });
});

describe('18.11 redo e: the dock', () => {
  it('the target size is set at once and the shown size eases toward it', async () => {
    installComponentMocks();
    defineWidgets();
    const d = mount<any>('<usa-dock magnify="2" range="100"><button>A</button><button>B</button></usa-dock>');
    const items = d.items as HTMLElement[];
    items.forEach((it, i) => (it.getBoundingClientRect = () => ({ left: i * 50, width: 40, top: 0, height: 40, right: i * 50 + 40, bottom: 40, x: 0, y: 0, toJSON() {} }) as DOMRect));
    d.magnifyAt(20);
    expect(items[0].style.getPropertyValue('--usa-dock-s')).toBe('2.000');
    await new Promise((r) => setTimeout(r, 40));
    const shown = Number(items[0].style.getPropertyValue('--usa-dock-v'));
    expect(shown).toBeGreaterThan(1);
    expect(shown).toBeLessThanOrEqual(2.05);
  });
  it('a click hops the item in one animation with a squash; reduced motion sets the shown size at once', () => {
    installComponentMocks();
    defineWidgets();
    const d = mount<any>('<usa-dock bounce><button>A</button></usa-dock>');
    anims.length = 0;
    d.items[0].click();
    expect(anims).toHaveLength(1);
    expect(anims[0].keyframes.some((k: any) => /^1\.0[1-6]\d* 0\.9/.test(String(k.scale)))).toBe(true);
    installComponentMocks({ reducedMotion: true });
    const r = mount<any>('<usa-dock><button>A</button></usa-dock>');
    r.magnifyAt(0);
    expect(r.items[0].style.getPropertyValue('--usa-dock-v')).toBe('1.000');
  });
});

describe('18.11 redo e: add to cart and reactions', () => {
  it('add to cart: green spreads from the press point, the label lifts, a drawn check comes in', () => {
    installComponentMocks();
    defineWidgets();
    const b = mount<any>('<usa-add-to-cart>Buy</usa-add-to-cart>');
    const btn = b.querySelector('.usa-atc-btn') as HTMLElement;
    btn.getBoundingClientRect = () => ({ left: 0, top: 0, width: 150, height: 40, right: 150, bottom: 40, x: 0, y: 0, toJSON() {} }) as DOMRect;
    btn.dispatchEvent(new MouseEvent('pointerdown', { clientX: 30, clientY: 20, bubbles: true }));
    anims.length = 0;
    btn.click();
    const fill = anims.find((a) => a.el === b.querySelector('.usa-atc-fill'))!;
    expect(String(fill.keyframes[0].clipPath)).toBe('circle(0px at 30.0px 20.0px)');
    expect(anims.some((a) => a.el === b.querySelector('.usa-atc-label'))).toBe(true);
    expect(anims.find((a) => a.el === b.querySelector('.usa-atc-done'))!.timing.delay).toBe(90);
    expect(b.querySelector('.usa-atc-done svg path')).not.toBeNull();
    expect(b.querySelector('.usa-atc-label').textContent).toBe('Buy');
  });
  it('reactions: the count rolls (the old one leaves as a hidden copy), copies drift up, the picker staggers in', () => {
    installComponentMocks();
    defineWidgets();
    const r = mount<any>('<usa-reactions emojis="👍" counts="3"></usa-reactions>');
    const pill = r.querySelector('.usa-rx-pill') as HTMLElement;
    anims.length = 0;
    pill.click();
    const ghost = pill.querySelector('.usa-rx-old') as HTMLElement;
    expect(ghost.textContent).toBe('3');
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect(pill.querySelector('.usa-rx-n:not(.usa-rx-old)')!.textContent).toBe('4');
    expect(pill.querySelectorAll('.usa-rx-float')).toHaveLength(3);
    anims.filter((a) => a.el === ghost).forEach((a) => a.finish());
    return Promise.resolve().then(() => {
      expect(pill.querySelector('.usa-rx-old')).toBeNull();
      anims.length = 0;
      (r.querySelector('.usa-rx-add') as HTMLElement).click();
      const items = Array.from(r.querySelectorAll('.usa-rx-picker button'));
      const delays = items.map((b) => anims.find((a) => a.el === b)!.timing.delay);
      expect(delays[1]! - delays[0]!).toBe(22);
    });
  });
  it('reduced motion: no roll copy, no floats', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets();
    const r = mount<any>('<usa-reactions emojis="👍" counts="3"></usa-reactions>');
    anims.length = 0;
    r.querySelector('.usa-rx-pill').click();
    expect(anims).toHaveLength(0);
    expect(r.querySelector('.usa-rx-old')).toBeNull();
  });
  it('no purple is left in their style sheets', () => {
    for (const f of ['dock', 'add-to-cart', 'reactions']) {
      const css = read(`src/components/widgets/${f}.css`);
      expect(css, f).not.toMatch(/#7c5cff|#a78bfa|#8b5cf6/i);
      expect(css, f).toContain('#2456E8');
    }
  });
});
