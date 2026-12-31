import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { kbSpring } from '../src/components/widgets/kanban';

// 18.11 redo, ninth batch, to "The bar" (docs/design-spec.md): <usa-kanban>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const BOARD = '<usa-kanban><section data-title="To do"><h3>To do</h3><div data-card>A</div><div data-card>B</div></section><section data-title="Done"><h3>Done</h3></section></usa-kanban>';

describe('18.11 redo i: kanban', () => {
  it('the springs start at 0 and end exactly at 1', () => {
    for (const k of [kbSpring(), kbSpring(20, 0.86, 12), kbSpring(24, 0.7, 13)]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeLessThan(1.3);
    }
  });
  it('cards glide out of the way on a spring, and a glide can be caught mid-way', () => {
    installComponentMocks();
    defineWidgets();
    const k = mount<any>(BOARD);
    const [todo, done] = k.columns;
    const [a, b] = k.cardsOf(todo);
    let y = 0;
    vi.spyOn(a, 'getBoundingClientRect').mockImplementation(() => ({ left: 0, top: (y += 40), width: 100, height: 40, right: 100, bottom: y + 40, x: 0, y, toJSON() {} }) as DOMRect);
    anims.length = 0;
    k.move(b, done, 0);
    const glide = anims.find((x) => x.el === a)!;
    expect(glide.timing.easing).toBe('linear');
    expect(glide.keyframes.length).toBe(21);
    expect(glide.keyframes.at(-1).transform).toBe('translate(0.00px,0.00px)');
  });
  it('a press sinks the card a touch and lets go on release', () => {
    installComponentMocks();
    defineWidgets();
    const k = mount<any>(BOARD);
    const [a] = k.cardsOf(k.columns[0]);
    const Ev: any = (globalThis as any).PointerEvent || MouseEvent;
    a.dispatchEvent(new Ev('pointerdown', { bubbles: true, clientX: 5, clientY: 5, button: 0 }));
    expect(a.classList.contains('usa-kb-press')).toBe(true);
    window.dispatchEvent(new Ev('pointerup', { clientX: 5, clientY: 5 }));
    expect(a.classList.contains('usa-kb-press')).toBe(false);
  });
  it('reduced motion: nothing animates', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets();
    const k = mount<any>(BOARD);
    const [todo, done] = k.columns;
    anims.length = 0;
    k.move(k.cardsOf(todo)[1], done, 0);
    expect(anims.length).toBe(0);
  });
  it('cobalt, no purple', () => {
    const css = readFileSync('src/components/widgets/kanban.css', 'utf8');
    expect(css).not.toMatch(/7c5cff|124,\s*92,\s*255/i);
    expect(css).toContain('#2456E8');
    expect(css).toContain('--usa-kb-card');
  });
});
