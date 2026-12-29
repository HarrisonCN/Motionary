import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, finishAll, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { inkTravel } from '../src/components/widgets/pagination';

// 18.11 redo, third batch, to "The bar" (docs/design-spec.md): <usa-star-rating>, <usa-pagination> and
// <usa-disclosure>. The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo c: <usa-pagination>', () => {
  it('the ink reaches with its front edge and the back edge catches up, ending exactly on the page', () => {
    const k = inkTravel(0, 34, 72, 34);
    expect(k[0]).toEqual([0, 34]);
    expect(k[k.length - 1]).toEqual([72, 34]);
    const [l, w] = k[3];
    expect(l + w - 34).toBeGreaterThan(l); // the right edge has travelled further than the left one
    expect(Math.max(...k.map(([, w2]) => w2))).toBeGreaterThan(40); // it stretches on the way
    const back = inkTravel(72, 34, 0, 34);
    expect(back[3][0]).toBeLessThan(72 - (72 + 34 - (back[3][0] + back[3][1]))); // going left, the left edge leads
  });
  it('a page change inside the window plays the sampled travel; the ink lands at once in its style', () => {
    installComponentMocks();
    defineWidgets('6.7');
    const left = vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return Number(this.dataset.page || 0) * 36;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(34);
    const p = mount<any>('<usa-pagination total="5" page="2"></usa-pagination>');
    anims.length = 0;
    p.page = 3;
    const ink = p.querySelector('.usa-pg-ink') as HTMLElement;
    expect(ink.style.transform).toBe('translateX(108px)');
    const a = anims.find((x) => x.el === ink)!;
    expect(a.keyframes.length).toBeGreaterThan(10);
    expect(a.timing.easing).toBe('linear');
    expect(String(a.keyframes[a.keyframes.length - 1].transform)).toBe('translateX(108.00px)');
    left.mockRestore();
  });
  it('cobalt by default and no purple left', () => {
    const css = read('src/components/widgets/pagination.css');
    expect(css).toContain('--usa-pg-c:#2456E8');
    expect(css).not.toMatch(/7c5cff/i);
  });
});

describe('18.11 redo c: <usa-star-rating>', () => {
  it('the star under the finger sinks while pressed', () => {
    installComponentMocks();
    defineWidgets('6.4');
    const r = mount<any>('<usa-star-rating value="2"></usa-star-rating>');
    const stars = r.querySelectorAll('.usa-star');
    r.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientX: 0 }));
    expect(stars[0].hasAttribute('data-pressed')).toBe(true);
    r.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    expect(stars[0].hasAttribute('data-pressed')).toBe(false);
  });
  it('a choice pops without a spin, the wave runs back from the chosen star, and six rays glint off it', () => {
    installComponentMocks();
    defineWidgets('6.4');
    const r = mount<any>('<usa-star-rating value="1"></usa-star-rating>');
    const stars = Array.from(r.querySelectorAll('.usa-star')) as HTMLElement[];
    anims.length = 0;
    r.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    const pop = anims.find((a) => a.el === stars[4])!;
    expect(JSON.stringify(pop.keyframes)).not.toContain('rotate');
    expect(Math.max(...pop.keyframes.map((k) => parseFloat(/scale\(([\d.]+)/.exec(String(k.transform))?.[1] ?? '1')))).toBeGreaterThan(1.15);
    const delay = (i: number) => Number(anims.find((a) => a.el === stars[i])!.timing.delay);
    expect(delay(3)).toBeLessThan(delay(0));
    expect(stars[4].querySelectorAll('.usa-star-spark')).toHaveLength(6);
  });
  it('warmer gold, no glow, a neutral empty star', () => {
    const css = read('src/components/widgets/star-rating.css');
    expect(css).toContain('--usa-star-on:#F2B23E');
    expect(css).not.toMatch(/fbbf24|251,191,36/i);
    expect(css).toContain('--usa-star-off:color-mix(in srgb,currentColor');
  });
});

describe('18.11 redo c: <usa-disclosure>', () => {
  const html = '<usa-disclosure><details><summary>A</summary><p>a</p></details><details><summary>B</summary><p>b</p></details></usa-disclosure>';
  it('opening, the content follows a beat behind; closing, it lets go first', async () => {
    installComponentMocks();
    defineWidgets('6.2');
    const d = mount<any>(html);
    const body = d.querySelector('details p') as HTMLElement;
    anims.length = 0;
    d.toggle(0);
    const open = anims.find((a) => a.el === body)!;
    expect(Number(open.timing.delay)).toBeGreaterThan(0);
    expect(open.keyframes[0].opacity).toBe(0);
    await finishAll();
    anims.length = 0;
    d.toggle(0);
    const close = anims.find((a) => a.el === body)!;
    expect(close.keyframes[close.keyframes.length - 1].opacity).toBe(0);
    expect(Number(close.timing.duration)).toBeLessThan(200);
    await finishAll();
    expect(d.querySelector('details').open).toBe(false);
    expect(close.cancelled).toBe(true); // the faded content does not stay faded for the next opening
  });
  it('cobalt by default and no purple left', () => {
    const css = read('src/components/widgets/disclosure.css');
    expect(css).toContain('--usa-disclosure-accent:#2456E8');
    expect(css).not.toMatch(/7c5cff|124,92,255/i);
  });
});
