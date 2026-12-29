import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { anims, installComponentMocks, mount } from './components-setup';
import { configureComponents } from '../src/components/base';
import { defineWidgets } from '../src/components/widgets';
import { bellSwing, bellPop } from '../src/components/widgets/notification-bell';
import { dropSpring } from '../src/components/widgets/file-drop';
import { dpSpring } from '../src/components/widgets/date-picker';

// 18.11 redo, fourth batch, to "The bar" (docs/design-spec.md): <usa-date-picker>, <usa-file-drop> and
// <usa-notification-bell>. The feel and the look change; tags, attributes, events and CSS variables stay as they were.

const read = (f: string) => readFileSync(f, 'utf8');

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('18.11 redo d: the motion curves', () => {
  it('the bell swings and dies away; the clapper starts a beat late and the other way', () => {
    const body = bellSwing(16), clap = bellSwing(-9, 24, 2.6, 0.16, 0.06);
    expect(body[0]).toBe(0);
    expect(body[body.length - 1]).toBe(0);
    expect(Math.max(...body)).toBeGreaterThan(8);
    expect(Math.abs(body[body.length - 3])).toBeLessThan(1.5);
    expect(clap[1]).toBe(0);
    expect(clap[3]).toBeLessThan(0);
  });
  it('the springs start at 0, pass 1 a little and end exactly at 1', () => {
    for (const k of [bellPop(), dropSpring(), dpSpring()]) {
      expect(k[0]).toBe(0);
      expect(k[k.length - 1]).toBe(1);
      expect(Math.max(...k)).toBeGreaterThan(1.005);
      expect(Math.max(...k)).toBeLessThan(1.2);
    }
  });
});

describe('18.11 redo d: <usa-date-picker>', () => {
  it('one disc sits behind the chosen day and travels to the next one on a spring', () => {
    installComponentMocks();
    defineWidgets('6.9');
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.date ? (Number(this.dataset.date.slice(8)) % 7) * 40 : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.date ? Math.floor(Number(this.dataset.date.slice(8)) / 7) * 40 : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(36);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(36);
    const p = mount<any>('<usa-date-picker value="2026-10-08"></usa-date-picker>');
    const disc = p.querySelector('.usa-dp-disc') as HTMLElement;
    expect(disc.hidden).toBe(false);
    expect(disc.style.transform).toBe('translate(40px,40px)');
    anims.length = 0;
    (p.querySelector('[data-date="2026-10-15"]') as HTMLElement).click();
    expect(disc.style.transform).toBe('translate(40px,80px)');
    const travel = anims.find((a) => a.el === disc)!;
    expect(travel.keyframes.length).toBeGreaterThan(10);
    expect(String(travel.keyframes[0].transform)).toContain('translate(40.00px,40.00px)');
    expect(String(travel.keyframes[travel.keyframes.length - 1].transform)).toContain('translate(40.00px,80.00px)');
    // the selected cell itself keeps the state; only one cell is selected
    expect(p.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
  });
  it('changing month: the old month slides away as a copy without roles, ids or focus, then leaves', async () => {
    installComponentMocks();
    defineWidgets('6.9');
    const p = mount<any>('<usa-date-picker value="2026-10-08"></usa-date-picker>');
    p.showMonth(1);
    const ghost = p.querySelector('.usa-dp-ghost') as HTMLElement;
    expect(ghost).toBeTruthy();
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect(ghost.querySelector('[role],[data-date],[tabindex],[aria-selected]')).toBeNull();
    expect(p.querySelectorAll('[role="grid"]')).toHaveLength(1);
    anims.filter((a) => a.el === ghost).forEach((a) => a.finish());
    await Promise.resolve();
    await Promise.resolve();
    expect(p.querySelector('.usa-dp-ghost')).toBeNull();
    expect(p.month).toBe('2026-11');
  });
  it('reduced motion: no copy and no travel', () => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('6.9');
    const p = mount<any>('<usa-date-picker value="2026-10-08"></usa-date-picker>');
    anims.length = 0;
    p.showMonth(1);
    (p.querySelector('[data-date="2026-11-12"]') as HTMLElement).click();
    expect(p.querySelector('.usa-dp-ghost')).toBeNull();
    expect(anims).toHaveLength(0);
  });
});

describe('18.11 redo d: <usa-file-drop>', () => {
  it('a drawn tray icon, files set down on a spring, a check in a ring when done', () => {
    installComponentMocks();
    defineWidgets('6.9');
    const d = mount<any>('<usa-file-drop multiple></usa-file-drop>');
    expect(d.querySelector('.usa-fd-icon svg .usa-fd-arrow')).toBeTruthy();
    anims.length = 0;
    d.addFiles([new File(['a'], 'a.txt'), new File(['b'], 'b.txt')]);
    const items = d.querySelectorAll('.usa-fd-item');
    const a0 = anims.find((a) => a.el === items[0])!, a1 = anims.find((a) => a.el === items[1])!;
    expect(a0.keyframes.length).toBeGreaterThan(8);
    expect(Number(a1.timing.delay)).toBeGreaterThan(Number(a0.timing.delay));
    expect(items[0].querySelector('.usa-fd-check circle')).toBeTruthy();
  });
});

describe('18.11 redo d: <usa-notification-bell>', () => {
  it('ringing swings the body and the clapper separately; the badge pops on a spring', () => {
    installComponentMocks();
    configureComponents({ reducedMotion: 'user' });
    defineWidgets('7.4');
    const b = mount<any>('<usa-notification-bell></usa-notification-bell>');
    anims.length = 0;
    b.notify('Hi');
    const bell = anims.find((a) => a.el === b.querySelector('.usa-nb-bell'))!;
    const clap = anims.find((a) => a.el === b.querySelector('.usa-nb-clapper'))!;
    expect(bell.keyframes.length).toBeGreaterThan(10);
    expect(clap).toBeTruthy();
    const badge = anims.find((a) => a.el === b.querySelector('.usa-nb-badge'))!;
    expect(Number(badge.timing.delay)).toBeGreaterThan(0);
    expect(badge.keyframes.length).toBeGreaterThan(8);
  });
});

describe('18.11 redo d: colours', () => {
  it('cobalt by default and no purple left in the three style sheets', () => {
    const fd = read('src/components/widgets/file-drop.css'), nb = read('src/components/widgets/notification-bell.css'), dp = read('src/components/widgets/date-picker.css');
    expect(fd).toContain('--usa-fd-c:#2456E8');
    expect(dp).toContain('--usa-dp-c:#2456E8');
    for (const css of [fd, nb, dp]) expect(css).not.toMatch(/7c5cff|124,92,255|f5f3ff/i);
  });
});
