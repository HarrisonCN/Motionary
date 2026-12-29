import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { SWITCH_THUMB, SWITCH_FILL, switchSpring, switchLanding } from '../src/components/widgets/switch';
import { SEGMENTED_SPRING, segStretch, nearestSegment } from '../src/components/widgets/segmented';
import { ringSpring, ringSpringV } from '../src/components/widgets/meters';

// 18.11 redo of three early, much-used parts to "The bar" (docs/design-spec.md): <usa-switch>, <usa-segmented> and
// <usa-progress-ring>. The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');
const pointer = (el: Element, type: string, x = 0, t = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 0, button: 0 });
  Object.defineProperty(e, 'timeStamp', { value: t });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
const box = (el: Element, left: number, w: number, h = 30) =>
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ left, top: 0, right: left + w, bottom: h, width: w, height: h, x: left, y: 0, toJSON: () => ({}) } as DOMRect);

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo: the springs', () => {
  const settle = (s: { stiffness: number; damping: number }) => {
    let x = 0, v = 0, peak = 0;
    for (let t = 0; t < 2000; t += 16) {
      [x, v] = switchSpring(x, v, 1, 16, s);
      peak = Math.max(peak, x);
    }
    return { x, v, peak };
  };
  it('the switch thumb overshoots a little and settles; the fill is slower and trails', () => {
    const thumb = settle(SWITCH_THUMB), fill = settle(SWITCH_FILL);
    expect(thumb.x).toBeCloseTo(1, 4);
    expect(thumb.peak).toBeGreaterThan(1.01);
    expect(thumb.peak).toBeLessThan(1.08);
    let a = 0, av = 0, b = 0, bv = 0;
    for (let i = 0; i < 6; i++) {
      [a, av] = switchSpring(a, av, 1, 16, SWITCH_THUMB);
      [b, bv] = switchSpring(b, bv, 1, 16, SWITCH_FILL);
    }
    expect(b).toBeLessThan(a);
    expect(fill.x).toBeCloseTo(1, 3);
  });
  it('a released drag lands past half way, or the way it was flicked', () => {
    expect([switchLanding(0.6, 0), switchLanding(0.4, 0), switchLanding(0.2, 5), switchLanding(0.9, -5), switchLanding(0.5, 0)]).toEqual([true, false, true, false, true]);
  });
  it('the segmented thumb stretches with speed, at most a third of its width, and picks the nearest segment', () => {
    expect(segStretch(0, 90)).toBe(0);
    expect(segStretch(400, 90)).toBeCloseTo(18, 5);
    expect(segStretch(-400, 90)).toBeCloseTo(18, 5);
    expect(segStretch(5000, 90)).toBe(30);
    expect(nearestSegment(10, [20, 60, 100])).toBe(0);
    expect(nearestSegment(70, [20, 60, 100])).toBe(1);
    expect(nearestSegment(200, [20, 60, 100])).toBe(2);
    expect(SEGMENTED_SPRING.damping / (2 * Math.sqrt(SEGMENTED_SPRING.stiffness))).toBeGreaterThan(0.7);
  });
  it('the ring spring starts at 0, overshoots by a few per cent, ends at 1 and passes a mid-flight speed on', () => {
    expect(ringSpring(0, 0.9)).toBeCloseTo(0, 6);
    let peak = 0;
    for (let t = 0; t <= 0.9; t += 0.01) peak = Math.max(peak, ringSpring(t, 0.9));
    expect(peak).toBeGreaterThan(1.01);
    expect(peak).toBeLessThan(1.06);
    expect(ringSpring(0.9, 0.9)).toBeCloseTo(1, 2);
    expect(ringSpringV(0, 0.9, 3)).toBeCloseTo(3, 1);
    expect(ringSpring(0.05, 0.9, 6)).toBeGreaterThan(ringSpring(0.05, 0.9, 0));
  });
});

describe('18.11 redo: the elements', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('6.4');
    defineWidgets('6.7');
  });

  it('switch: the thumb position is a CSS variable, and a drag past half way switches it once', () => {
    const w = mount<any>('<usa-switch label="Wi-Fi"></usa-switch>');
    const track = w.querySelector('.usa-sw-track') as HTMLElement;
    expect(track.style.getPropertyValue('--p')).toBe('0');
    w.click();
    expect(track.style.getPropertyValue('--p')).toBe('1');
    expect(track.style.getPropertyValue('--f')).toBe('1');
    w.click();
    const seen: boolean[] = [];
    w.addEventListener('usa:change', (e: CustomEvent) => seen.push(e.detail.checked));
    box(track, 0, 52);
    pointer(w, 'pointerdown', 10, 1000);
    pointer(w, 'pointermove', 22, 2000); // slowly: where it is let go decides
    expect(Number(track.style.getPropertyValue('--p'))).toBeCloseTo(12 / 22, 2);
    pointer(w, 'pointerup', 22, 2000);
    w.click(); // the click a drag ends with does not toggle again
    expect(w.checked).toBe(true);
    expect(seen).toEqual([true]);
    pointer(w, 'pointerdown', 40, 3000);
    pointer(w, 'pointermove', 34, 4000);
    pointer(w, 'pointerup', 34, 4000);
    expect(w.checked).toBe(true); // let go past half way on the on side
    pointer(w, 'pointerdown', 40, 5000);
    pointer(w, 'pointermove', 34, 5010); // a quick flick toward off
    pointer(w, 'pointerup', 34, 5010);
    expect(w.checked).toBe(false);
  });

  it('switch: the default colour is cobalt and no purple is left', () => {
    const css = read('src/components/widgets/switch.css');
    expect(css).toContain('--usa-sw-c:#2456E8');
    expect(css).not.toMatch(/7c5cff|124,92,255/i);
    for (const v of ['--usa-sw-c', '--usa-sw-w', '--usa-sw-h']) expect(css).toContain(v);
  });

  it('segmented: the thumb sits on the chosen segment; values and events are as before', () => {
    const s = mount<any>('<usa-segmented><button>Day</button><button>Week</button></usa-segmented>');
    const thumb = s.querySelector('.usa-seg-thumb') as HTMLElement;
    expect(thumb.style.left).toBe(`${s.segments[0].offsetLeft}px`);
    const seen: any[] = [];
    s.addEventListener('usa:change', (e: CustomEvent) => seen.push(e.detail));
    s.segments[1].click();
    expect(seen).toEqual([{ value: 1, label: 'Week' }]);
    expect(thumb.style.getPropertyValue('--usa-seg-squash')).toBe('1');
    const css = read('src/components/widgets/segmented.css');
    expect(css).toContain('--usa-seg-c:#2456E8');
    expect(css).not.toMatch(/7c5cff/i);
  });

  it('progress ring: the label keeps "25%" as its text, with a smaller per-cent sign; cobalt by default', () => {
    const r = mount<any>('<usa-progress-ring value="25"></usa-progress-ring>');
    const label = r.querySelector('.usa-pr-label') as HTMLElement;
    expect(label.textContent).toBe('25%');
    expect(label.querySelector('.usa-pr-pct')!.textContent).toBe('%');
    r.value = 80;
    expect(label.textContent).toBe('80%');
    expect(label.querySelectorAll('.usa-pr-val')).toHaveLength(1);
    const css = read('src/components/widgets/meters.css');
    expect(css).toContain('--usa-pr-color:#2456E8');
    expect(css).not.toMatch(/7c5cff/i);
  });
});

describe('18.11 redo: a new value mid-flight carries on without a jump', () => {
  it('progress ring', () => {
    installComponentMocks();
    defineWidgets('6.4');
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    const t0 = performance.now();
    vi.spyOn(performance, 'now').mockReturnValue(t0);
    const r = mount<any>('<usa-progress-ring variant="bar" value="100" duration="1000"></usa-progress-ring>');
    const fill = r.querySelector('.usa-pr-fill') as HTMLElement;
    frames.splice(0).forEach((f) => f(t0 + 200));
    const mid = parseFloat(/scaleX\(([\d.]+)/.exec(fill.style.transform)![1]);
    expect(mid).toBeGreaterThan(0.2);
    expect(mid).toBeLessThan(1);
    vi.spyOn(performance, 'now').mockReturnValue(t0 + 200);
    r.value = 0;
    frames.splice(0).forEach((f) => f(t0 + 216));
    const next = parseFloat(/scaleX\(([\d.]+)/.exec(fill.style.transform)![1]);
    // it was going up fast: it keeps going up for a moment before it turns round, never jumping back to 0
    expect(next).toBeGreaterThanOrEqual(mid - 0.02);
    vi.unstubAllGlobals();
  });
});
