import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { cartSpring } from '../src/components/widgets/cart-drawer';

// 18.11 redo, eighth batch, to "The bar" (docs/design-spec.md): <usa-cart-drawer>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo h: cart drawer', () => {
  it('the springs start at 0 and end exactly at 1', () => {
    for (const k of [cartSpring(), cartSpring(22, 0.9, 11), cartSpring(18, 0.42, 12)]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeLessThan(1.4);
    }
  });
  it('drawn bag and close icons; adding pops the badge after the bag takes the item', () => {
    installComponentMocks();
    defineWidgets();
    const c = mount<any>('<usa-cart-drawer></usa-cart-drawer>');
    expect(c.querySelector('.usa-cd2-toggle svg.usa-cd2-bag')).not.toBeNull();
    expect(c.querySelector('.usa-cd2-close svg')).not.toBeNull();
    expect(c.textContent).not.toContain('🛒');
    anims.length = 0;
    c.add({ id: 'a', name: 'A', price: 10 });
    const bag = anims.find((a) => a.el === c.querySelector('.usa-cd2-bag'))!;
    const badge = anims.find((a) => a.el === c.querySelector('.usa-cd2-badge'))!;
    expect(bag.timing.delay).toBe(120);
    expect(badge.timing.delay).toBe(160);
    const row = c.querySelector('.usa-cd2-item');
    expect(anims.some((a) => a.el === row && a.keyframes[0].maxHeight === '0.0px')).toBe(true);
    anims.length = 0;
    c.add({ id: 'a', name: 'A', price: 10 });
    expect(anims.some((a) => a.el === row.querySelector('.usa-cd2-qty'))).toBe(true);
    expect(anims.some((a) => a.el === row && String(a.keyframes[0].backgroundColor).includes('36 86 232'))).toBe(true);
  });
  it('opening: the drawer slides on a spring and its rows rise in one after another; reopening clears the old fade', () => {
    installComponentMocks();
    defineWidgets();
    const c = mount<any>('<usa-cart-drawer items=\'[{"name":"A","price":1},{"name":"B","price":2}]\'></usa-cart-drawer>');
    anims.length = 0;
    c.toggle(true);
    const panel = anims.find((a) => a.el === c.querySelector('.usa-cd2-panel'))!;
    expect(String(panel.keyframes[0].transform)).toBe('translateX(105.00%)');
    expect(String(panel.keyframes[panel.keyframes.length - 1].transform)).toBe('translateX(0.00%)');
    const items = Array.from(c.querySelectorAll('.usa-cd2-item'));
    const d = items.map((li) => anims.find((a) => a.el === li)!.timing.delay as number);
    expect(d[1] - d[0]).toBe(40);
    c.toggle(false);
    const fade = anims.find((a) => a.el === c.querySelector('.usa-cd2-backdrop') && a.keyframes[0].opacity === 1)!;
    expect(fade.timing.fill).toBe('forwards');
    c.toggle(true);
    expect(fade.playState).toBe('idle');
  });
  it('reduced motion: nothing animates', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets();
    const c = mount<any>('<usa-cart-drawer></usa-cart-drawer>');
    anims.length = 0;
    c.add({ name: 'A', price: 1 });
    c.toggle(true);
    c.toggle(false);
    expect(anims).toHaveLength(0);
  });
  it('no purple is left in its style sheet', () => {
    const css = readFileSync('src/components/widgets/cart-drawer.css', 'utf8');
    expect(css).not.toMatch(/#7c5cff|#a78bfa|124,\s*92,\s*255/i);
    expect(css).toContain('#2456E8');
  });
});
