import { afterEach, describe, expect, it, vi } from 'vitest';
import { installComponentMocks, mount, tick } from './components-setup';
import { fireAll } from './setup';
import { createBreath } from '../src/runtime/breath';
import { registry } from '../src/runtime/registry';
import { REST_FEEL_ATTR, REST_FEEL_AMOUNT, restFeelDepth, restFeelDelay } from '../src/components/physics/rest-feel';
import { defineProgress } from '../src/components/feedback/progress';
import { defineBadge } from '../src/components/ui/badge';
import { defineToaster, toast } from '../src/components/feedback/toast';
import { defineBarChart } from '../src/components/widgets/bar-chart';
import { defineCoffeeTimer } from '../src/components/widgets/coffee-timer';

// 18.3 "Rest states I: data and status": a live part of the progress, badge, toast, chart and live-activity families
// breathes with the page (volume, light, shadow only); rest halves it, sleep and reduced motion stop it; one at a time;
// `data-mo-era="17"` is unchanged.

const define = () => {
  defineProgress();
  defineBadge();
  defineToaster();
  defineBarChart();
  defineCoffeeTimer();
};
const html = document.documentElement;
const breathing = (el: Element | null) => el?.getAttribute(REST_FEEL_ATTR);

interface Case { name: string; family: string; html: string; part: (el: HTMLElement) => Element | null }
const CASES: Case[] = [
  { name: 'usa-progress', family: 'progress', html: '<usa-progress value="40"></usa-progress>', part: (el) => el },
  { name: 'usa-badge', family: 'badge', html: '<usa-badge value="3" pulse>Inbox</usa-badge>', part: (el) => el },
  { name: 'usa-bar-chart', family: 'chart', html: '<usa-bar-chart live values="3,5,8" labels="a,b,c"></usa-bar-chart>', part: (el) => el.querySelector('.usa-bc-item:last-child .usa-bc-bar') },
  { name: 'usa-coffee-timer', family: 'activity', html: '<usa-coffee-timer running></usa-coffee-timer>', part: (el) => el },
];

afterEach(() => {
  document.body.replaceChildren();
  html.removeAttribute('data-mo-era');
  html.removeAttribute('data-mo-breath');
  delete (registry().slots as any).breath;
  vi.restoreAllMocks();
});

describe.each(CASES)('18.3 rest feel on <$name>', ({ family, html: markup, part }) => {
  const setup = (opts?: { reducedMotion: boolean }) => {
    installComponentMocks(opts);
    define();
    const el = mount<HTMLElement>(markup);
    fireAll([el], true);
    return { el, p: part(el) };
  };

  it('a live part breathes on the page breath: marked, lined up, nothing moves', () => {
    const { p } = setup();
    expect(p).toBeTruthy();
    expect(breathing(p)).toBe(family);
    const style = (p as HTMLElement).style;
    expect(style.getPropertyValue('--mo-rest-period')).toBe('5500ms');
    expect(style.getPropertyValue('--mo-rest-delay')).toMatch(/^-?\d+ms$/);
  });

  it('reduced motion: nothing breathes', () => {
    const { p } = setup({ reducedMotion: true });
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
  });

  it('data-mo-era="17" keeps the 17 behaviour: nothing is added', () => {
    html.setAttribute('data-mo-era', '17');
    const { p } = setup();
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    expect((p as HTMLElement).style.getPropertyValue('--mo-rest-period')).toBe('');
  });

  it('one thing at a time: another focused element keeps this one still', () => {
    const other = document.createElement('div');
    document.body.append(other);
    const b = createBreath({ reduced: false, ticker: { add: () => () => {}, remove() {} } as any });
    registry().slots.breath = b as any;
    b.focus(other);
    const { p } = setup();
    expect(p?.hasAttribute(REST_FEEL_ATTR)).toBe(false);
    b.destroy();
  });
});

describe('18.3 rest feel: quiet parts stay still', () => {
  it('a finished, paused or errored progress bar, a plain badge and a chart without live do not breathe', () => {
    installComponentMocks();
    define();
    for (const m of ['<usa-progress value="100"></usa-progress>', '<usa-progress value="40" state="paused"></usa-progress>', '<usa-progress value="40" state="error"></usa-progress>', '<usa-badge value="3">x</usa-badge>', '<usa-bar-chart values="1,2" labels="a,b"></usa-bar-chart>', '<usa-coffee-timer></usa-coffee-timer>']) {
      const el = mount<HTMLElement>(m);
      fireAll([el], true);
      expect(el.querySelector(`[${REST_FEEL_ATTR}]`) || el.hasAttribute(REST_FEEL_ATTR), m).toBeFalsy();
      document.body.replaceChildren();
    }
  });

  it('progress starts breathing when its value moves off 100 and stops at 100', () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-progress value="100"></usa-progress>');
    expect(breathing(el)).toBeNull();
    el.setAttribute('value', '60');
    expect(breathing(el)).toBe('progress');
    el.setAttribute('value', '100');
    expect(breathing(el)).toBeNull();
  });

  it('only the newest toast breathes, and the next one takes over', async () => {
    installComponentMocks();
    define();
    const a = toast('first', { duration: 0 })!;
    expect(breathing(a.element)).toBe('toast');
    const b = toast('second', { duration: 0 })!;
    expect(breathing(b.element)).toBe('toast');
    expect(breathing(a.element)).toBeNull();
    b.close();
    await tick();
    expect(breathing(a.element)).toBe('toast');
  });

  it('switching the page to era 17 stops the breath', async () => {
    installComponentMocks();
    define();
    const el = mount<HTMLElement>('<usa-progress value="40"></usa-progress>');
    expect(breathing(el)).toBe('progress');
    html.setAttribute('data-mo-era', '17');
    await tick();
    expect(breathing(el)).toBeNull();
  });
});

describe('18.3 rest timing (fake clock)', () => {
  const fakeTicker = () => ({ add: () => () => {}, remove() {} }) as any;
  it('45 s without input is shallower, 3 min stops, a hidden tab sleeps at once, input wakes', () => {
    let t = 0;
    const ticks = new Set<(t: number, d: number) => void>();
    const tk = { add: (fn: any) => (ticks.add(fn), () => ticks.delete(fn)), remove: (fn: any) => ticks.delete(fn) } as any;
    const c = createBreath({ ticker: tk, now: () => t, reduced: false });
    c.subscribe(() => {});
    const step = (to: number) => { while (t < to) { t += 500; ticks.forEach((f) => f(t, 500)); } };
    step(44000);
    expect(restFeelDepth(html.getAttribute('data-mo-breath'))).toBe(1);
    step(46000);
    expect(html.getAttribute('data-mo-breath')).toBe('rest');
    expect(restFeelDepth('rest')).toBe(0.5);
    step(181000);
    expect(html.getAttribute('data-mo-breath')).toBe('sleep');
    expect(restFeelDepth('sleep')).toBe(0);
    c.wake();
    step(182000);
    expect(html.getAttribute('data-mo-breath')).toBe('wake');
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    step(182500);
    expect(html.getAttribute('data-mo-breath')).toBe('sleep');
    delete (document as any).hidden;
    c.destroy();
  });

  it('the amounts stay inside rule 2 and the loop lines up with the breath', () => {
    for (const a of Object.values(REST_FEEL_AMOUNT)) {
      expect(a.scale ?? 0).toBeLessThanOrEqual(0.015);
      expect(a.light ?? 0).toBeLessThanOrEqual(0.03);
      expect(a.shadow ?? 0).toBeLessThanOrEqual(0.08);
    }
    expect(restFeelDelay(0)).toBe(0);
    expect(restFeelDelay(1000)).toBe(-1000);
    expect(restFeelDelay(5500 + 1000)).toBe(-1000);
  });
});
