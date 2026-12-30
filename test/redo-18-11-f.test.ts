import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { lbSpring } from '../src/components/widgets/leaderboard';
import { xpSpring } from '../src/components/widgets/xp-bar';

// 18.11 redo, sixth batch, to "The bar" (docs/design-spec.md): <usa-leaderboard> and <usa-xp-bar>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo f', () => {
  it('the springs start at 0, pass 1 a little and end exactly at 1', () => {
    for (const k of [lbSpring(), lbSpring(24, 0.62, 9), xpSpring(), xpSpring(22, 0.38)]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...k)).toBeLessThan(1.4);
    }
  });
  it('leaderboard: the climber lifts off on a spring and its rank chip pops in; the passed rows slide without lifting', () => {
    installComponentMocks();
    defineWidgets();
    const b = mount<any>('<usa-leaderboard><li data-score="980">Ada</li><li data-score="870">Alan</li><li data-score="760">Grace</li></usa-leaderboard>');
    const rows = () => Array.from(b.querySelectorAll('.usa-lb-row')) as HTMLElement[];
    const place = (r: HTMLElement) => Array.from(b.querySelectorAll('.usa-lb-row')).indexOf(r) * 40;
    rows().forEach((r) => (r.getBoundingClientRect = () => ({ top: place(r), left: 0, width: 300, height: 36, right: 300, bottom: place(r) + 36, x: 0, y: place(r), toJSON() {} }) as DOMRect));
    anims.length = 0;
    b.setScore('Grace', 1000);
    const grace = rows().find((r) => r.dataset.name === 'Grace')!;
    const climb = anims.find((a) => a.el === grace && a.keyframes.some((k: any) => /scale\(1\.0[12]/.test(String(k.transform))))!;
    expect(climb).toBeTruthy();
    expect(String(climb.keyframes[0].transform)).toContain('translateY(80.00px)');
    expect(String(climb.keyframes[climb.keyframes.length - 1].transform)).toContain('translateY(0.00px)');
    const chip = anims.find((a) => a.el === grace.querySelector('.usa-lb-delta'))!;
    expect(chip.timing.delay).toBe(260);
    const ada = rows().find((r) => r.dataset.name === 'Ada')!;
    const slide = anims.find((a) => a.el === ada && String(a.keyframes[0].transform).includes('translateY'));
    if (slide) expect(slide.keyframes.every((k: any) => String(k.transform).includes('scale(1.0000)'))).toBe(true);
  });
  it('xp bar: the fill springs to its length with a sheen; a level-up flashes the track and spreads a ring from the badge', () => {
    vi.useFakeTimers();
    installComponentMocks();
    defineWidgets();
    const x = mount<any>('<usa-xp-bar level="3" xp="40" per="100"></usa-xp-bar>');
    anims.length = 0;
    x.add(30);
    const fill = x.querySelector('.usa-xp-fill');
    const grow = anims.find((a) => a.el === fill && String(a.keyframes[0].transform).startsWith('scaleX'))!;
    expect(grow.keyframes.length).toBe(21);
    expect(grow.keyframes[grow.keyframes.length - 1].transform).toBe('scaleX(0.7000)');
    expect(anims.some((a) => a.el === fill && a.keyframes[0].backgroundPosition)).toBe(true);
    anims.length = 0;
    x.add(45);
    expect(anims.some((a) => a.el === x.querySelector('.usa-xp-flash'))).toBe(true);
    const ring = anims.find((a) => a.el === x.querySelector('.usa-xp-lvl') && a.keyframes[0].boxShadow)!;
    expect(ring.timing.delay).toBe(360);
    expect(x.hasAttribute('data-levelup')).toBe(true);
    vi.advanceTimersByTime(1400);
    expect(x.hasAttribute('data-levelup')).toBe(false);
    vi.useRealTimers();
  });
  it('reduced motion: nothing animates', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets();
    const x = mount<any>('<usa-xp-bar level="1" xp="90"></usa-xp-bar>');
    const b = mount<any>('<usa-leaderboard><li data-score="2">A</li><li data-score="1">B</li></usa-leaderboard>');
    anims.length = 0;
    x.add(30);
    b.setScore('B', 5);
    expect(anims).toHaveLength(0);
  });
  it('no purple is left in their style sheets', () => {
    for (const f of ['leaderboard', 'xp-bar']) {
      const css = read(`src/components/widgets/${f}.css`);
      expect(css, f).not.toMatch(/#7c5cff|#a78bfa|124,\s*92,\s*255/i);
      expect(css, f).toContain('#2456E8');
    }
  });
});
