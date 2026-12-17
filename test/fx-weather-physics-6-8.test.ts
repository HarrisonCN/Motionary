// 6.8 weather & physics effect packs, kept apart from the widget tests (18.6.1).
// These effects don't need the widget catalogue. With all widgets defined, jsdom's getComputedStyle walks every
// widget stylesheet on each call, so the canvas test grew with the library (2.8 s → 5.2 s on CI) and hit the
// 5 s timeout on Node 20. On its own, with no widgets defined, it takes milliseconds.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { installComponentMocks, mount } from './components-setup';
import { configureComponents } from '../src/components/base';
import { WEATHER_FX, PHYSICS2_FX, registerWeatherPack, registerPhysicsPack, registerAllPlugins, EFFECT_PACKS, VerletWorld, skyAt } from '../src/components/fx2';
import { getEffect } from '../src/components/fx';
import { COMPONENT_ENTRIES } from '../scripts/categories.mjs';

beforeEach(() => {
  installComponentMocks();
  document.body.innerHTML = '';
});
afterEach(() => {
  vi.unstubAllGlobals();
  configureComponents({ reducedMotion: 'user' });
});

const ctx = (reduced = false): any => ({ reduced, animate: (el: Element, k: Keyframe[], o: any) => (el as any).animate(k, o), onCleanup() {} });

describe('weather & physics packs', () => {
  it('register (also via registerAllPlugins) as their own entries', () => {
    registerWeatherPack();
    registerPhysicsPack();
    registerAllPlugins();
    expect(WEATHER_FX.map((d) => d.name)).toEqual(['rain-glass', 'snowfall', 'lightning', 'fog', 'aurora-veil', 'day-cycle']);
    expect(PHYSICS2_FX.map((d) => d.name)).toEqual(['soft-body', 'magnet', 'cloth', 'rope', 'pinball']);
    for (const d of [...WEATHER_FX, ...PHYSICS2_FX]) expect(getEffect(d.name)).toBe(d);
    expect(EFFECT_PACKS.weather).toBe(WEATHER_FX);
    expect(EFFECT_PACKS.physics).toBe(PHYSICS2_FX);
    expect(COMPONENT_ENTRIES['fx-weather']).toBe('fx2/weather');
    expect(COMPONENT_ENTRIES['fx-physics']).toBe('fx2/physics2');
  });
  it('lightning is photosensitive-safe by default', () => {
    const l = WEATHER_FX.find((d) => d.name === 'lightning')!;
    expect((l.defaults as any).interval).toBeGreaterThanOrEqual(2.5);
    expect((l.defaults as any).glow).toBeLessThanOrEqual(0.22);
  });
  it('skyAt interpolates the sky through the day', () => {
    expect(skyAt(12)[0]).toBe('rgb(40,130,230)');
    expect(skyAt(0)).toEqual(skyAt(24));
    expect(skyAt(6)[0]).not.toBe(skyAt(18)[0]);
  });
  it('VerletWorld: gravity, sticks keep length, pinned points stay', () => {
    const w = new VerletWorld(1000, 1, 8);
    const a = w.add(0, 0, true);
    const b = w.add(10, 0);
    w.link(a, b);
    for (let i = 0; i < 30; i++) w.step(1 / 60);
    const p = w.points[b];
    expect(w.points[a]).toMatchObject({ x: 0, y: 0 });
    expect(p.y).toBeGreaterThan(0);
    expect(Math.hypot(p.x, p.y)).toBeCloseTo(10, 0);
    w.push(p.x, p.y, 5, 0, 5);
    expect(w.points[b].x).toBeGreaterThan(p.x - 5);
  });
  it('canvas backgrounds mount a canvas and clean up; soft-body / magnet move and restore', () => {
    vi.stubGlobal('requestAnimationFrame', () => 1);
    registerWeatherPack();
    registerPhysicsPack();
    const el = mount<HTMLElement>('<div><span>a</span><span>b</span></div>');
    for (const d of [...WEATHER_FX, ...PHYSICS2_FX.filter((x) => x.kind === 'background')]) {
      const stop = d.run(el, { ...d.defaults }, ctx()) as () => void;
      expect(el.querySelector('canvas'), d.name).toBeTruthy();
      stop();
      expect(el.querySelector('canvas')).toBeNull();
    }
    const mag = getEffect('magnet')!;
    const stop = mag.run(el, { ...mag.defaults }, ctx()) as () => void;
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: 5, clientY: 5 }));
    stop();
    expect((el.children[0] as HTMLElement).style.transition).toBe('');
    const sb = getEffect('soft-body')!;
    expect(sb.reduced).toBe('skip');
  });
});
