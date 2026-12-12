import { afterEach, describe, expect, it, vi } from 'vitest';
import { installComponentMocks, anims, mount, tick } from './components-setup';
import { springEasing } from '../src/components/physics/spring';
import { MOTION_TOKENS_18 } from '../src/components/tokens';
import { PRESS_FEEL_SINK, PRESS_FEEL_SINK_MS, PRESS_FEEL_SPRING, PRESS_FEEL_ATTR, pressFeelActive } from '../src/components/physics/press-feel';
import { defineSwitch } from '../src/components/widgets/switch';
import { defineSegmented } from '../src/components/widgets/segmented';
import { defineNumberStepper } from '../src/components/widgets/number-stepper';
import { defineSelect } from '../src/components/widgets/select';
import { defineCombobox } from '../src/components/widgets/combobox';
import { defineSlider } from '../src/components/ui/slider';
import { defineCheckbox } from '../src/components/click/checkbox';

// 18.1 "Press feel I: form controls": the form controls sink a little while pressed and settle on spring.alive;
// `data-mo-era="17"` keeps the 17 behaviour and reduced motion keeps them still.

const SINK = String(PRESS_FEEL_SINK);
const define = () => {
  defineSwitch();
  defineSegmented();
  defineNumberStepper();
  defineSelect();
  defineCombobox();
  defineSlider();
  defineCheckbox();
};

const fire = (el: Element, type: string, init: Record<string, unknown> = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 10, ...init });
  Object.defineProperty(e, 'pointerId', { value: (init.pointerId as number) ?? 1 });
  Object.defineProperty(e, 'isPrimary', { value: true });
  Object.defineProperty(e, 'pointerType', { value: 'mouse' });
  el.dispatchEvent(e);
};
const key = (el: Element, type: 'keydown' | 'keyup', k: string) => el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
/** The press animations on `part`: the ones between scale 1 and the sink. */
const pressAnims = (part: Element) => anims.filter((a) => a.el === part && a.keyframes.length === 2 && a.keyframes.every((k) => k.scale === '1' || k.scale === SINK));
const alive = springEasing(PRESS_FEEL_SPRING);

interface Case {
  name: string;
  html: string;
  part: (el: HTMLElement) => Element;
  target?: (el: HTMLElement) => Element;
  keys: boolean;
}
const CASES: Case[] = [
  { name: 'usa-switch', html: '<usa-switch label="Wi-Fi"></usa-switch>', part: (el) => el.querySelector('.usa-sw-track')!, keys: true },
  { name: 'usa-checkbox', html: '<usa-checkbox label="Agree"></usa-checkbox>', part: (el) => el.querySelector('.usa-checkbox-box')!, keys: true },
  { name: 'usa-segmented', html: '<usa-segmented><button>Day</button><button>Week</button></usa-segmented>', part: (el) => el.querySelectorAll('.usa-seg-item')[1], keys: true },
  { name: 'usa-slider', html: '<usa-slider value="40"></usa-slider>', part: (el) => el.querySelector('.usa-slider-thumb')!, target: (el) => el, keys: false },
  { name: 'usa-number-stepper', html: '<usa-number-stepper label="Seats" value="2"></usa-number-stepper>', part: (el) => el.querySelectorAll('.usa-form-step-button')[1], keys: true },
  { name: 'usa-select', html: `<usa-select label="Size" options='[{"value":"s","label":"Small"}]'></usa-select>`, part: (el) => el.querySelector('select')!, keys: false },
  { name: 'usa-combobox', html: `<usa-combobox label="City" options='[{"value":"a","label":"Amsterdam"}]'></usa-combobox>`, part: (el) => el.querySelector('input[role="combobox"]')!, keys: false },
];

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-mo-era');
  vi.restoreAllMocks();
});

describe('18.1 press feel: the shared helper', () => {
  it('uses the spring.alive token and the 70 ms sink of the 18.0 button', () => {
    expect(PRESS_FEEL_SPRING).toEqual(MOTION_TOKENS_18.spring.alive);
    expect(PRESS_FEEL_SINK_MS).toBe(70);
    expect(PRESS_FEEL_SINK).toBeGreaterThan(0.9);
    expect(PRESS_FEEL_SINK).toBeLessThan(1);
  });
  it('runs only in the 18 era with motion allowed', () => {
    expect(pressFeelActive(false)).toBe(true);
    expect(pressFeelActive(true)).toBe(false);
    document.documentElement.setAttribute('data-mo-era', '17');
    expect(pressFeelActive(false)).toBe(false);
  });
});

describe.each(CASES)('18.1 press feel on <$name>', ({ html, part, target, keys }) => {
  const setup = () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>(html);
    const p = part(el);
    return { el, p, t: target ? target(el) : p };
  };

  it('a pointer press sinks while held, then settles on spring.alive', async () => {
    const { p, t } = setup();
    expect(p).toBeTruthy();
    fire(t, 'pointerdown');
    const [dip] = pressAnims(p);
    expect(dip).toBeTruthy();
    expect(dip.keyframes).toEqual([{ scale: '1' }, { scale: SINK }]);
    expect(dip.timing).toMatchObject({ duration: PRESS_FEEL_SINK_MS, easing: 'ease-in' });
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(true);
    fire(t, 'pointerup');
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
    dip.finish();
    await tick();
    const settle = pressAnims(p)[1];
    expect(settle).toBeTruthy();
    expect(settle.keyframes).toEqual([{ scale: SINK }, { scale: '1' }]);
    expect(settle.timing).toMatchObject({ easing: alive.easing, duration: alive.duration });
  });

  it('a cancelled pointer eases back without landing on the spring', async () => {
    const { p, t } = setup();
    fire(t, 'pointerdown');
    fire(t, 'pointercancel');
    await tick();
    const back = pressAnims(p)[1];
    expect(back).toBeTruthy();
    expect(back.timing.easing).toBe('ease-out');
    expect(pressAnims(p).some((a) => a.timing.easing === alive.easing)).toBe(false);
  });

  if (keys) {
    it('Space presses it too: sink on keydown, settle on keyup', async () => {
      const { p } = setup();
      key(p, 'keydown', ' ');
      const [dip] = pressAnims(p);
      expect(dip?.keyframes).toEqual([{ scale: '1' }, { scale: SINK }]);
      key(p, 'keyup', ' ');
      dip.finish();
      await tick();
      expect(pressAnims(p)[1]?.timing.easing).toBe(alive.easing);
    });
  }

  it('reduced motion: nothing moves', async () => {
    installComponentMocks({ reducedMotion: true });
    define();
    const el = mount<HTMLElement>(html);
    const p = part(el);
    const t = target ? target(el) : p;
    fire(t, 'pointerdown');
    fire(t, 'pointerup');
    if (keys) key(p, 'keydown', 'Enter'), key(p, 'keyup', 'Enter');
    await tick();
    expect(pressAnims(p)).toHaveLength(0);
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
  });

  it('data-mo-era="17" keeps the 17 behaviour: no press animation', async () => {
    document.documentElement.setAttribute('data-mo-era', '17');
    const { p, t } = setup();
    fire(t, 'pointerdown');
    fire(t, 'pointerup');
    if (keys) key(p, 'keydown', 'Enter'), key(p, 'keyup', 'Enter');
    await tick();
    expect(pressAnims(p)).toHaveLength(0);
    expect(p.hasAttribute(PRESS_FEEL_ATTR)).toBe(false);
  });
});

describe('18.1 press feel: details', () => {
  it('a disabled switch does not sink', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-switch disabled></usa-switch>');
    fire(el, 'pointerdown');
    expect(pressAnims(el.querySelector('.usa-sw-track')!)).toHaveLength(0);
  });
  it('a disabled stepper button does not sink', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-number-stepper value="0" min="0"></usa-number-stepper>');
    const minus = el.querySelectorAll<HTMLButtonElement>('.usa-form-step-button')[0];
    expect(minus.disabled).toBe(true);
    fire(minus, 'pointerdown');
    expect(pressAnims(minus)).toHaveLength(0);
  });
  it('the value and events are the same in both eras (visual only)', () => {
    for (const era of ['18', '17']) {
      installComponentMocks();
      define();
      document.documentElement.setAttribute('data-mo-era', era);
      const el = mount<HTMLElement & { checked: boolean }>('<usa-switch></usa-switch>');
      const seen: boolean[] = [];
      el.addEventListener('usa:change', (e) => seen.push((e as CustomEvent).detail.checked));
      fire(el, 'pointerdown');
      fire(el, 'pointerup');
      el.click();
      expect(el.checked).toBe(true);
      expect(seen).toEqual([true]);
      document.body.replaceChildren();
    }
  });
  it('the checkbox box settles on spring.alive in 18 and keeps the bouncy spring on a 17 page', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-checkbox></usa-checkbox>');
    el.click();
    const box = el.querySelector('.usa-checkbox-box')!;
    const pop18 = anims.filter((a) => a.el === box && String(a.keyframes[0].transform).includes('scale(0.75)')).pop()!;
    expect(pop18.timing.easing).toBe(alive.easing);
    document.body.replaceChildren();
    document.documentElement.setAttribute('data-mo-era', '17');
    const el17 = mount<HTMLElement>('<usa-checkbox></usa-checkbox>');
    el17.click();
    const box17 = el17.querySelector('.usa-checkbox-box')!;
    const pop17 = anims.filter((a) => a.el === box17 && String(a.keyframes[0].transform).includes('scale(0.75)')).pop()!;
    expect(pop17.timing).toMatchObject({ easing: springEasing('bouncy').easing, duration: springEasing('bouncy').duration });
  });
});
