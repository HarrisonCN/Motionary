import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { defineWidgets } from '../src/components/widgets';
import { TAB_LEAD, TAB_TRAIL, tabSpring } from '../src/components/widgets/tab-bar';
import { stepperSpring, stepperArrival } from '../src/components/widgets/stepper';
import { toastSpring, toastThrown } from '../src/components/widgets/toast';

// 18.11 redo, second batch, to "The bar" (docs/design-spec.md): <usa-tab-bar>, <usa-stepper> and <usa-toast-stack>.
// The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');
const pointer = (el: Element, type: string, x = 0, t = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 0, button: 0 });
  Object.defineProperty(e, 'timeStamp', { value: t });
  Object.defineProperty(e, 'pointerId', { value: 1 });
  el.dispatchEvent(e);
};
const edges = (ink: HTMLElement) => {
  const l = parseFloat(/translateX\(([-\d.]+)px\)/.exec(ink.style.transform)?.[1] ?? '0');
  return [l, l + parseFloat(ink.style.width || '0')];
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('18.11 redo b: the motion curves', () => {
  it('the tab edge in front is stiffer than the edge behind, and both settle', () => {
    let a = 0, av = 0, b = 0, bv = 0;
    for (let t = 0; t < 96; t += 16) {
      [a, av] = tabSpring(a, av, 100, 16, TAB_LEAD);
      [b, bv] = tabSpring(b, bv, 100, 16, TAB_TRAIL);
    }
    expect(a).toBeGreaterThan(b + 10);
    for (let t = 0; t < 2000; t += 16) {
      [a, av] = tabSpring(a, av, 100, 16, TAB_LEAD);
      [b, bv] = tabSpring(b, bv, 100, 16, TAB_TRAIL);
    }
    expect(a).toBeCloseTo(100, 2);
    expect(b).toBeCloseTo(100, 2);
  });
  it('the stepper ink overshoots by about 2% and ends exactly at 1; the next step lights when the ink gets there', () => {
    const k = stepperSpring();
    expect(k[0]).toBe(0);
    expect(k[k.length - 1]).toBe(1);
    expect(Math.max(...k)).toBeGreaterThan(1.005);
    expect(Math.max(...k)).toBeLessThan(1.04);
    const at = stepperArrival();
    expect(at).toBeGreaterThan(0.2);
    expect(at).toBeLessThan(0.6);
  });
  it('a toast arrives with a small overshoot; a long drag or a flick the same way throws it, a slow short one does not', () => {
    const k = toastSpring();
    expect(k[0]).toBe(0);
    expect(k[k.length - 1]).toBe(1);
    expect(Math.max(...k)).toBeGreaterThan(1.01);
    expect(toastThrown(90, 0)).toBe(true);
    expect(toastThrown(-90, 0)).toBe(true);
    expect(toastThrown(30, 0.9)).toBe(true);
    expect(toastThrown(30, -0.9)).toBe(false);
    expect(toastThrown(30, 0.1)).toBe(false);
    expect(toastThrown(6, 2)).toBe(false);
  });
});

describe('18.11 redo b: <usa-tab-bar>', () => {
  const html = '<usa-tab-bar><button>A</button><button>B</button><button>C</button><button>D</button></usa-tab-bar>';
  const setup = () => {
    installComponentMocks();
    defineWidgets('6.2');
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    const t = mount<any>(html);
    const tabs = Array.from(t.querySelectorAll('[role="tab"]')) as HTMLElement[];
    tabs.forEach((b, i) => {
      Object.defineProperty(b, 'offsetLeft', { configurable: true, get: () => 4 + i * 104 });
      Object.defineProperty(b, 'offsetWidth', { configurable: true, get: () => 100 });
    });
    let now = performance.now();
    const run = (n: number) => {
      for (let i = 0; i < n; i++) frames.splice(0).forEach((f) => f((now += 16)));
    };
    // start from the second tab, at rest
    t.select(1);
    run(200);
    return { t, ink: t.querySelector('.usa-tab-bar-ink') as HTMLElement, run };
  };
  it('the edge in front leads, the one behind catches up, and it lands on the tab', () => {
    const { t, ink, run } = setup();
    expect(edges(ink)).toEqual([108, 208]);
    t.select(3);
    run(3);
    const [l, r] = edges(ink);
    expect(r - 208).toBeGreaterThan(l - 108); // the right edge has travelled further than the left one
    expect(r - l).toBeGreaterThan(100); // stretched
    run(120);
    expect(edges(ink)).toEqual([316, 416]);
  });
  it('a new pick mid-flight carries on from where both edges are', () => {
    const { t, ink, run } = setup();
    t.select(3);
    run(4);
    const before = edges(ink);
    t.select(1);
    run(1);
    const after = edges(ink);
    expect(Math.abs(after[0] - before[0])).toBeLessThan(40);
    expect(Math.abs(after[1] - before[1])).toBeLessThan(40);
    run(120);
    expect(edges(ink)).toEqual([108, 208]);
  });
  it('cobalt by default and no purple left', () => {
    const css = read('src/components/widgets/tab-bar.css');
    expect(css).toContain('--usa-tab-accent:#2456E8');
    expect(css).not.toMatch(/7c5cff/i);
  });
});

describe('18.11 redo b: <usa-stepper>', () => {
  it('the rail fills on a sampled spring, and the next step lights when the ink reaches it (going back, at once)', () => {
    installComponentMocks();
    defineWidgets('6.7');
    const s = mount<any>('<usa-stepper value="0"><span>A</span><span>B</span><span>C</span></usa-stepper>');
    anims.length = 0;
    s.next();
    expect(s.style.getPropertyValue('--usa-st-p')).toBe('50.00%');
    const fill = anims.find((a) => a.el.classList.contains('usa-st-fill'))!;
    expect(fill.keyframes.length).toBeGreaterThan(8);
    expect(fill.timing.easing).toBe('linear');
    expect(String(fill.keyframes[fill.keyframes.length - 1].transform)).toBe('scaleX(0.5000)');
    const dot = anims.find((a) => a.el === s.steps[1].querySelector('.usa-st-dot'))!;
    expect(Number(dot.timing.delay)).toBeGreaterThan(100);
    expect(String(dot.keyframes[0].boxShadow)).toContain('inset 0 0 0 0');
    anims.length = 0;
    s.prev();
    const back = anims.find((a) => a.el === s.steps[0].querySelector('.usa-st-dot'))!;
    expect(Number(back.timing.delay)).toBe(0);
  });
  it('cobalt by default and no purple left', () => {
    const css = read('src/components/widgets/stepper.css') + read('src/components/widgets/stepper.ts');
    expect(css).toContain('--usa-st-c:#2456E8');
    expect(css).not.toMatch(/7c5cff|124,92,255/i);
  });
});

describe('18.11 redo b: <usa-toast-stack>', () => {
  it('drawn icons, a time line that runs the duration, and toasts behind hide their text', () => {
    installComponentMocks();
    defineWidgets('6.3');
    const s = mount<any>('<usa-toast-stack duration="3000"></usa-toast-stack>');
    s.show({ title: 'Saved', message: 'One', type: 'success' });
    s.show({ message: 'Two', duration: 0 });
    const [front, back] = s.querySelectorAll('.usa-tstack');
    expect(front.querySelector('.usa-tstack-icon svg')).toBeTruthy();
    expect(front.querySelector('.usa-tstack-time')).toBeNull(); // duration 0: no time line
    expect(back.querySelector('.usa-tstack-time').style.getPropertyValue('--usa-tstack-d')).toBe('3000ms');
    expect(back.hasAttribute('data-behind')).toBe(true);
    expect(front.hasAttribute('data-behind')).toBe(false);
    s.dispatchEvent(new Event('pointerenter'));
    expect(back.hasAttribute('data-behind')).toBe(false);
  });
  it('a short slow drag springs back; a flick throws it away the way it went', () => {
    installComponentMocks();
    defineWidgets('6.3');
    const s = mount<any>('<usa-toast-stack duration="0"></usa-toast-stack>');
    const seen: string[] = [];
    s.addEventListener('usa:dismiss', (e: CustomEvent) => seen.push(e.detail.reason));
    s.show('Hello');
    const li = s.querySelector('.usa-tstack') as HTMLElement;
    anims.length = 0;
    pointer(li, 'pointerdown', 100, 1);
    pointer(li, 'pointermove', 120, 200);
    pointer(li, 'pointermove', 130, 400);
    pointer(li, 'pointerup', 130, 400);
    expect(seen).toEqual([]);
    const spring = anims.find((a) => a.el === li)!;
    expect(String(spring.keyframes[0].translate)).toBe('30.00px 0');
    expect(String(spring.keyframes[spring.keyframes.length - 1].translate)).toBe('0.00px 0');
    anims.length = 0;
    pointer(li, 'pointerdown', 100, 1000);
    pointer(li, 'pointermove', 90, 1008);
    pointer(li, 'pointermove', 70, 1016);
    pointer(li, 'pointerup', 70, 1016);
    expect(seen).toEqual(['swipe']);
    const away = anims.find((a) => a.el === li && String(a.keyframes[1].translate).startsWith('-'))!;
    expect(away).toBeTruthy();
  });
  it('the keyboard rule stays, and the default card is the frosted dark one', () => {
    const css = read('src/components/widgets/toast.css');
    expect(css).toMatch(/usa-toast-stack\[data-position\^="bottom"\]\{bottom:calc\(12px \+ var\(--usa-kb,0px\)\)\}/);
    expect(css).toContain('backdrop-filter:blur(18px)');
    expect(css).not.toMatch(/#3b82f6|#22c55e|#f59e0b|#ef4444/);
  });
});
