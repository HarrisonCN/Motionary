import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import { LINE_LOOPS, lineLoopCaption, lineLoopName, lineLoopSvg, loopDelay, loopPeriod } from '../src/components/widgets/line-loops-18';
import { LIGHT_LOADERS, glowFor, lightAt, lightLoaderName, lightLoaderWires, lightTint, project, turn3 } from '../src/components/widgets/light-loader-kit-18';
import { PIXEL_STATES, pixelFrame, pixelState, pixelWord } from '../src/components/widgets/pixel-status-kit-18';
import { DEFAULT_STAGES, GEN_STAGES, MATRIX_SCENES, formatSeconds, matrixFrame, matrixScene, parseStages, seeded, stageAt, stageLoop, totalSeconds } from '../src/components/widgets/agent-kit-18';
import { MOMENT_DARK, MOMENT_LIGHT, MOMENT_TILES, momentInfo, momentName } from '../src/components/widgets/moment-tiles-kit-18';
import { parseDeskTasks } from '../src/components/widgets/agent-desk';
import { LIGHT_STUDIES } from '../src/components/widgets/light-study';
import { components as cat } from '../showcase/catalog/guanmo-18.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { installComponentMocks } from './components-setup';

const read = (f: string) => readFileSync(f, 'utf8');
const mount = <T extends HTMLElement>(html: string): T => {
  const box = document.createElement('div');
  box.innerHTML = html;
  document.body.append(box);
  return box.firstElementChild as T;
};
const events = (el: Element, type: string) => {
  const got: any[] = [];
  el.addEventListener(`usa:${type}`, (e) => got.push((e as CustomEvent).detail));
  return got;
};

const PART1 = ['usa-line-loop', 'usa-light-loader', 'usa-pixel-status', 'usa-agent-run', 'usa-dot-matrix-gen', 'usa-agent-desk', 'usa-moment-tile', 'usa-moment-grid', 'usa-light-study'];

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('18.0 line loops', () => {
  it('has the 42 loops of the wall, each drawn as one svg with an accent dot', () => {
    expect(LINE_LOOPS).toHaveLength(42);
    expect(new Set(LINE_LOOPS).size).toBe(42);
    for (const n of LINE_LOOPS) {
      const svg = lineLoopSvg(n);
      expect(svg.startsWith('<svg class="usa-ll-svg" viewBox="0 0 48 48"'), n).toBe(true);
      expect(svg, n).toMatch(/class="a"|class="as"/);
    }
  });
  it('normalises names and captions', () => {
    expect(lineLoopName(' Brewing ')).toBe('brewing');
    expect(lineLoopName('in flight')).toBe('flying');
    expect(lineLoopName('dna')).toBe('splicing');
    expect(lineLoopName('nope')).toBe('orbiting');
    expect(lineLoopCaption('flying')).toBe('In flight');
    expect(lineLoopCaption('brewing')).toBe('Brewing');
  });
  it('periods divide the page breath and delays put every loop on one clock', () => {
    expect(loopPeriod(1)).toBe(2750);
    expect(loopPeriod(2)).toBe(1375);
    expect(loopPeriod(0)).toBe(2750);
    expect(loopPeriod(100)).toBe(Math.round(2750 / 4));
    expect(loopDelay(0)).toBe(0);
    expect(loopDelay(1000)).toBe(-1000);
    expect(loopDelay(5600)).toBe(-100);
    expect(Object.is(loopDelay(5500), -0)).toBe(false);
  });
});

describe('18.0 light loaders', () => {
  it('has 36 shapes with real wireframes', () => {
    expect(LIGHT_LOADERS).toHaveLength(36);
    for (const n of LIGHT_LOADERS) {
      const w = lightLoaderWires(n);
      expect(w.length, n).toBeGreaterThan(0);
      for (const line of w) for (const p of line) for (const v of p) expect(Number.isFinite(v), n).toBe(true);
    }
    expect(lightLoaderName('Double helix')).toBe('double-helix');
    expect(lightLoaderName('x')).toBe('cube');
  });
  it('turns, projects and lights points', () => {
    const p = turn3([1, 0, 0], 0, Math.PI / 2);
    expect(p[0]).toBeCloseTo(0);
    expect(p[2]).toBeCloseTo(-1);
    const [, , depth] = project([0, 0, 1]);
    expect(depth).toBe(1);
    const l = lightAt(0);
    expect(glowFor(l, l)).toBe(1);
    expect(glowFor([5, 5, 5], l)).toBe(0);
    expect(lightTint('violet')).not.toEqual(lightTint('nope'));
  });
});

describe('18.0 pixel status', () => {
  it('has 12 states with 49-pixel frames in 0…1', () => {
    expect(PIXEL_STATES).toHaveLength(12);
    for (const s of PIXEL_STATES)
      for (const f of [0, 3, 17, 60]) {
        const v = pixelFrame(s, f);
        expect(v, s).toHaveLength(49);
        expect(v.every((x) => x >= 0 && x <= 1), s).toBe(true);
      }
    expect(pixelState('search')).toBe('searching');
    expect(pixelState('?')).toBe('thinking');
    expect(pixelWord('done')).toBe('Done');
  });
  it('done draws its check one pixel at a time', () => {
    const lit = (f: number) => pixelFrame('done', f).filter((x) => x > 0).length;
    expect([lit(0), lit(1), lit(4), lit(7), lit(30)]).toEqual([0, 1, 4, 7, 7]);
  });
});

describe('18.0 agent kit', () => {
  it('parses stages and walks a run', () => {
    const s = parseStages(DEFAULT_STAGES);
    expect(s).toHaveLength(7);
    expect(totalSeconds(s)).toBe(7.8);
    expect(s[1]).toEqual({ name: 'Searching', seconds: 1.6, loop: 'searching' });
    expect(parseStages('A:2:rocking|B:x')).toEqual([{ name: 'A', seconds: 2, loop: 'rocking' }, { name: 'B', seconds: 1, loop: 'orbiting' }]);
    expect(parseStages('')).toHaveLength(7);
    expect(stageAt(s, 0)).toEqual({ index: 0, within: 0 });
    expect(stageAt(s, 0.9).index).toBe(1);
    expect(stageAt(s, 99)).toEqual({ index: 7, within: 1 });
    expect(stageLoop('Drafting')).toBe('typing');
    expect([formatSeconds(0.04), formatSeconds(7.8), formatSeconds(12.4)]).toEqual(['0.0s', '7.8s', '12s']);
  });
  it('the LED matrix settles from noise into the scene', () => {
    for (const k of Object.keys(MATRIX_SCENES)) expect(MATRIX_SCENES[k], k).toHaveLength(64);
    const scene = matrixScene('heart');
    const end = matrixFrame(scene, 1, 5);
    expect(end).toEqual(scene.split('').map((c) => (c === '#' ? 1 : 0)));
    expect(matrixFrame(scene, 0.1, 3)).not.toEqual(end);
    expect(matrixFrame(scene, 0.1, 3)).toEqual(matrixFrame(scene, 0.1, 3));
    expect(totalSeconds(parseStages(GEN_STAGES))).toBe(12);
    const r = seeded(4);
    expect(r()).toBeGreaterThanOrEqual(0);
  });
  it('desk tasks fall back to the demo on bad JSON', () => {
    expect(parseDeskTasks('nope').length).toBe(3);
    expect(parseDeskTasks('[]').length).toBe(3);
    expect(parseDeskTasks('[{"title":"A","stages":"X:1","calls":["f()"]}]')).toEqual([{ title: 'A', stages: 'X:1', calls: ['f()'] }]);
  });
});

describe('18.0 moment tiles', () => {
  it('has the 36 + 36 tiles of the two walls', () => {
    expect(MOMENT_LIGHT).toHaveLength(36);
    expect(MOMENT_DARK).toHaveLength(36);
    expect(MOMENT_TILES).toHaveLength(72);
    expect(momentInfo('like')).toEqual({ set: 'dark', kind: 'toggle', label: 'Like', states: 2, n: 129 });
    expect(momentInfo('upload').kind).toBe('press');
    expect(momentInfo('spirograph').kind).toBe('loop');
    expect(momentName('Play / Pause')).toBe('play-pause');
    expect(momentName('Moiré')).toBe('moire');
    expect(momentName('zzz')).toBe('arc-pair');
  });
});

describe('18.0 part 1 elements', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('18.0');
  });

  it('registers under 18.0 with mo-* and usa-* names', () => {
    for (const t of PART1) {
      expect(Object.keys(WIDGETS['18.0'])).toContain(t);
      expect(customElements.get(t), t).toBeTruthy();
      expect(customElements.get(t.replace('usa-', 'mo-')), t).toBeTruthy();
    }
  });

  it('<mo-line-loop> draws its icon and caption and holds still under reduced motion', () => {
    const el = mount<any>('<mo-line-loop name="in flight"></mo-line-loop>');
    const root = el.querySelector('.usa-ll')!;
    expect(root.getAttribute('aria-label')).toBe('In flight');
    expect(root.hasAttribute('data-still')).toBe(true);
    expect(el.querySelector('svg.usa-ll-svg')).toBeTruthy();
    expect(el.querySelector('.usa-ll-cap')!.textContent).toBe('In flight');
    el.setAttribute('label', '');
    expect(el.querySelector('.usa-ll-cap')).toBeNull();
    expect(el.name).toBe('flying');
  });

  it('<mo-light-loader> and <mo-light-study> render without a canvas context', () => {
    const a = mount<any>('<mo-light-loader name="torus" tint="ice"></mo-light-loader>');
    expect(a.querySelector('canvas')).toBeTruthy();
    expect(a.querySelector('.usa-lld')!.getAttribute('aria-label')).toBe('Torus');
    for (const n of LIGHT_STUDIES) {
      const s = mount<any>(`<mo-light-study name="${n}"></mo-light-study>`);
      expect(s.querySelector('.usa-ls')!.getAttribute('data-name')).toBe(n);
    }
  });

  it('<mo-pixel-status> swaps state in place and reports it', () => {
    const el = mount<any>('<mo-pixel-status state="thinking"></mo-pixel-status>');
    expect(el.querySelectorAll('.usa-px-grid i')).toHaveLength(49);
    expect(el.querySelector('[role="status"]')!.getAttribute('aria-label')).toBe('Thinking');
    const got = events(el, 'change');
    el.state = 'done';
    expect(got).toEqual([{ state: 'done' }]);
    expect(el.querySelector('.usa-px')!.getAttribute('data-state')).toBe('done');
  });

  it('<mo-agent-run> steps through its stages and finishes with the total', () => {
    vi.useFakeTimers();
    const el = mount<any>('<mo-agent-run prompt="Do it" stages="A:1|B:2"></mo-agent-run>');
    expect(el.querySelectorAll('.usa-ar-step')).toHaveLength(2);
    const stages = events(el, 'stage');
    const done = events(el, 'done');
    el.start();
    expect(stages).toEqual([{ index: 0, name: 'A' }]);
    vi.advanceTimersByTime(1000);
    expect(stages[1]).toEqual({ index: 1, name: 'B' });
    vi.advanceTimersByTime(2000);
    expect(done).toEqual([{ seconds: 3 }]);
    expect(el.querySelector('.usa-ar')!.hasAttribute('data-done')).toBe(true);
    expect(el.querySelector('.usa-ar-done')!.textContent).toBe('Done · 3.0s');
    el.reset();
    expect(el.querySelector('.usa-ar')!.hasAttribute('data-done')).toBe(false);
  });

  it('<mo-dot-matrix-gen> is a button with 64 LEDs', () => {
    const el = mount<any>('<mo-dot-matrix-gen scene="star" idle-label="Go"></mo-dot-matrix-gen>');
    expect(el.querySelector('button.usa-dm')).toBeTruthy();
    expect(el.querySelectorAll('.usa-dm-grid i')).toHaveLength(64);
    expect(el.querySelector('.usa-dm-stage')!.textContent).toBe('Go');
    expect(typeof el.generate).toBe('function');
  });

  it('<mo-agent-desk> lays out three panes for its tasks', () => {
    const el = mount<any>('<mo-agent-desk tasks=\'[{"title":"One","stages":"A:1|B:1"},{"title":"Two"}]\'></mo-agent-desk>');
    expect(el.querySelectorAll('.usa-ad > section')).toHaveLength(3);
    expect(el.querySelectorAll('.usa-ad-task')).toHaveLength(2);
    expect(el.querySelectorAll('.usa-ad-stage')).toHaveLength(2);
  });

  it('<mo-moment-tile> is a button; toggles flip, report and count', () => {
    const el = mount<any>('<mo-moment-tile name="like"></mo-moment-tile>');
    const b = el.querySelector('button.usa-mt')!;
    expect(b.getAttribute('data-theme')).toBe('dark');
    expect(b.getAttribute('aria-pressed')).toBe('false');
    const changes = events(el, 'change');
    const presses = events(el, 'press');
    (b as HTMLButtonElement).click();
    expect(el.pressed).toBe(true);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(changes).toEqual([{ name: 'like', pressed: true, count: 129 }]);
    expect(presses).toEqual([{ name: 'like' }]);
    const up = mount<any>('<mo-moment-tile name="upload"></mo-moment-tile>');
    expect(up.querySelector('button')!.hasAttribute('aria-pressed')).toBe(false);
    expect(up.querySelector('button')!.getAttribute('data-theme')).toBe('light');
  });

  it('<mo-moment-grid> fills itself with the 36 tiles of its set', () => {
    const el = mount<any>('<mo-moment-grid set="dark"></mo-moment-grid>');
    const tiles = el.querySelectorAll('mo-moment-tile');
    expect(tiles).toHaveLength(36);
    expect(tiles[0].getAttribute('name')).toBe('orbit-pair');
    const own = mount<any>('<mo-moment-grid><mo-moment-tile name="radio"></mo-moment-tile></mo-moment-grid>');
    expect(own.querySelectorAll('mo-moment-tile')).toHaveLength(1);
  });
});

describe('18.0 guanmo moments: catalog, demo page and docs', () => {
  it('is in the catalog and the component store, credits its sources and has a demo page and docs', () => {
    const ids = cat.map((c: any) => c.id);
    for (const t of PART1) expect(ids).toContain(t.replace('usa-', ''));
    const page = read('showcase/guanmo-18.html');
    const doc = read('docs/guanmo-18.md');
    expect(page).toContain("defineWidgets('18.0')");
    for (const c of cat as any[]) {
      expect(c.since).toBe('18.0');
      expect((RELEASE_COMPONENTS as any[]).some((r) => r.id === c.id), c.id).toBe(true);
      expect(page, c.id).toContain(`mo-${c.id}`);
      for (const p of c.inspiration) {
        expect(page, p.url).toContain(p.url);
        expect(doc, p.url).toContain(p.url);
      }
      expect(read(`docs/components/${c.tag}.md`)).toContain(c.tag.replace('usa-', 'mo-'));
    }
    for (const a of page.match(/<a href="https:\/\/x\.com[^>]*>/g) || []) expect(a).toContain('rel="noopener noreferrer"');
    expect(read('CHANGELOG.md')).toContain('18.0 guanmo moments');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('18.0')");
  });
});
