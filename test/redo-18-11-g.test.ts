import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { pgSpring } from '../src/components/widgets/product-gallery';

// 18.11 redo, seventh batch, to "The bar" (docs/design-spec.md): <usa-product-gallery>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const html = '<usa-product-gallery><img src="a.png" alt="Front"><img src="b.png" alt="Side"><img src="c.png" alt="Back"></usa-product-gallery>';

describe('18.11 redo g: product gallery', () => {
  it('the spring starts at 0 and ends exactly at 1', () => {
    for (const k of [pgSpring(), pgSpring(24, 0.92, 9), pgSpring(18, 0.72, 12)]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeLessThan(1.25);
    }
  });
  it('the new photo slides in over the old one, which leaves as a hidden copy and is removed', async () => {
    installComponentMocks();
    defineWidgets();
    const g = mount<any>(html);
    anims.length = 0;
    g.next();
    const ghost = g.querySelector('.usa-pg2-ghost') as HTMLImageElement;
    expect(ghost.getAttribute('src')).toBe('a.png');
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect(ghost.alt).toBe('');
    const main = g.querySelector('.usa-pg2-main:not(.usa-pg2-ghost)') as HTMLImageElement;
    expect(main.getAttribute('src')).toBe('b.png');
    const slide = anims.find((a) => a.el === main)!;
    expect(String(slide.keyframes[0].transform)).toBe('translateX(100.00%)');
    expect(String(slide.keyframes[slide.keyframes.length - 1].transform)).toBe('translateX(0.00%)');
    anims.filter((a) => a.el === ghost).forEach((a) => a.finish());
    await Promise.resolve();
    expect(g.querySelector('.usa-pg2-ghost')).toBeNull();
    expect(g.querySelector('.usa-pg2-count').textContent).toBe('2 / 3');
  });
  it('the ring travels with its front edge leading', () => {
    installComponentMocks();
    defineWidgets();
    const g = mount<any>(html);
    const thumbs = Array.from(g.querySelectorAll('.usa-pg2-thumb')) as HTMLElement[];
    thumbs.forEach((t, i) => {
      Object.defineProperty(t, 'offsetLeft', { configurable: true, get: () => i * 64 });
      Object.defineProperty(t, 'offsetWidth', { configurable: true, get: () => 56 });
    });
    g.go(0);
    (g.querySelector('.usa-pg2-ring') as HTMLElement).style.transform = 'translateX(0px)';
    (g.querySelector('.usa-pg2-ring') as HTMLElement).style.width = '56px';
    anims.length = 0;
    g.go(2);
    const ring = anims.find((a) => a.el === g.querySelector('.usa-pg2-ring'))!;
    const widths = ring.keyframes.map((k: any) => parseFloat(k.width));
    expect(Math.max(...widths)).toBeGreaterThan(56);
    expect(widths[widths.length - 1]).toBeCloseTo(56, 1);
    expect(String(ring.keyframes[ring.keyframes.length - 1].transform)).toBe('translateX(128.00px)');
  });
  it('reduced motion: no copy, no slide', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets();
    const g = mount<any>(html);
    anims.length = 0;
    g.next();
    expect(anims).toHaveLength(0);
    expect(g.querySelector('.usa-pg2-ghost')).toBeNull();
  });
  it('no purple is left in its style sheet', () => {
    const css = readFileSync('src/components/widgets/product-gallery.css', 'utf8');
    expect(css).not.toMatch(/#7c5cff|#a78bfa/i);
    expect(css).toContain('#2456E8');
  });
});
