import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineWidgets } from '../src/components/widgets';
import { breathLap, breathShift, loaderFollowsBreath, LOADER_BREATH } from '../src/components/widgets';
import { DEFAULT_MOTION_ERA, motionEra } from '../src/components/core/era';
import { MOTION_TOKENS, MOTION_TOKENS_17, MOTION_TOKENS_18, motionToken } from '../src/components/tokens';
import { registry } from '../src/runtime/registry';
import { installComponentMocks, anims, tick } from './components-setup';
import { defineClickComponents, SPRING_ALIVE, PRESS_SINK, PRESS_SINK_MS } from '../src/components/click';

// 18.0: the defaults switch from the 17 feel to the 18 feel; `<html data-mo-era="17">` keeps the old one.

const mount = <T extends HTMLElement>(html: string): T => {
  const box = document.createElement('div');
  box.innerHTML = html;
  document.body.append(box);
  return box.firstElementChild as T;
};

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-mo-era');
  document.documentElement.removeAttribute('data-mo-breath');
  delete (registry().slots as Record<string, unknown>).breath;
  vi.restoreAllMocks();
});

describe('18.0 default era', () => {
  it('a page without the attribute is in the 18 era', () => {
    expect(DEFAULT_MOTION_ERA).toBe('18');
    expect(motionEra()).toBe('18');
    expect(MOTION_TOKENS).toEqual(MOTION_TOKENS_18);
    expect(motionToken('duration', 'normal')).toBe(MOTION_TOKENS_18.duration.normal);
  });
  it('data-mo-era="17" keeps the 17 tokens', () => {
    document.documentElement.setAttribute('data-mo-era', '17');
    expect(motionEra()).toBe('17');
    expect(motionToken('duration', 'normal')).toBe(MOTION_TOKENS_17.duration.normal);
  });
});

describe('18.0 loaders follow the page breath', () => {
  beforeEach(() => {
    installComponentMocks();
    defineWidgets('17.9');
  });

  it('breathLap picks the whole fraction of the breath nearest to the lap', () => {
    expect(LOADER_BREATH).toBe(5500);
    expect(breathLap(1200)).toBe(1100);
    expect(breathLap(1600)).toBe(1833);
    expect(breathLap(1000)).toBe(917);
    expect(breathLap(9000)).toBe(5500);
  });
  it('breathShift puts the loop in phase with the breath clock', () => {
    expect(breathShift(0, 1100)).toBe(0);
    expect(breathShift(1600, 1100)).toBe(-500);
  });
  it('only the 18 era with motion allowed follows, unless the page breath says sync: false', () => {
    expect(loaderFollowsBreath('18', false)).toBe(true);
    expect(loaderFollowsBreath('17', false)).toBe(false);
    expect(loaderFollowsBreath('18', true)).toBe(false);
    (registry().slots as Record<string, unknown>).breath = { sync: false };
    expect(loaderFollowsBreath('18', false)).toBe(false);
  });
  it('a loader without duration runs on the breath; with duration or on a 17 page it keeps its own lap', () => {
    const own = mount<HTMLElement>('<mo-six-dot-orbit duration="900"></mo-six-dot-orbit>');
    const page = mount<HTMLElement>('<mo-six-dot-orbit></mo-six-dot-orbit>');
    const rootOf = (el: HTMLElement) => el.querySelector('.usa-loader') as HTMLElement;
    expect(rootOf(page).dataset.breath).toBe('page');
    expect(rootOf(page).style.getPropertyValue('--lap')).toBe('1100ms');
    expect(rootOf(own).dataset.breath).toBe('own');
    expect(rootOf(own).style.getPropertyValue('--lap')).toBe('900ms');
    expect(rootOf(own).style.getPropertyValue('--shift')).toBe('0ms');
    document.documentElement.setAttribute('data-mo-era', '17');
    const old = mount<HTMLElement>('<mo-six-dot-orbit></mo-six-dot-orbit>');
    expect(rootOf(old).dataset.breath).toBe('own');
    expect(rootOf(old).style.getPropertyValue('--lap')).toBe('1200ms');
  });
});

describe('18.0 loaders under reduced motion', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.9');
  });
  it('keep their own lap and stand still', () => {
    const el = mount<HTMLElement>('<mo-six-dot-orbit></mo-six-dot-orbit>');
    const root = el.querySelector('.usa-loader') as HTMLElement;
    expect(root.dataset.breath).toBe('own');
    expect(root.hasAttribute('data-static')).toBe(true);
  });
});

describe('18.0 press feel on <usa-button>', () => {
  beforeEach(() => {
    installComponentMocks();
    defineClickComponents();
  });
  const press = (b: HTMLElement) => {
    b.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40, right: 100, bottom: 40 }) as DOMRect;
    const down = new MouseEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 20 });
    Object.defineProperty(down, 'pointerType', { value: 'mouse' });
    Object.defineProperty(down, 'pointerId', { value: 1 });
    b.dispatchEvent(down);
    const held = anims[anims.length - 1];
    (held as any).effect.getKeyframes = () => held.keyframes;
    b.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
  };
  it('sinks a little after the release, then settles on spring.alive', async () => {
    expect(SPRING_ALIVE).toEqual({ stiffness: 140, damping: 18, mass: 1 });
    expect(MOTION_TOKENS_18.spring.alive).toEqual(SPRING_ALIVE);
    const el = mount<HTMLElement>('<usa-button deform="squash"><button>Go</button></usa-button>');
    const b = el.querySelector('button')!;
    press(b);
    const dip = anims[anims.length - 1];
    expect(String(dip.keyframes[1].transform)).toContain(PRESS_SINK);
    expect(dip.timing).toMatchObject({ duration: PRESS_SINK_MS, easing: 'ease-in' });
    dip.finish();
    await tick();
    const settle = anims[anims.length - 1];
    expect(settle).not.toBe(dip);
    expect(settle.keyframes[0].transform).toBe(dip.keyframes[1].transform);
    expect(settle.keyframes[1]).toEqual({ transform: 'none' });
  });
  it('a 17 page keeps the 17 press: straight back on the old spring', () => {
    document.documentElement.setAttribute('data-mo-era', '17');
    const el = mount<HTMLElement>('<usa-button deform="squash"><button>Go</button></usa-button>');
    const b = el.querySelector('button')!;
    press(b);
    const back = anims[anims.length - 1];
    expect(back.keyframes[1]).toEqual({ transform: 'none' });
    expect(String(back.keyframes[0].transform)).not.toContain(PRESS_SINK);
  });
});
