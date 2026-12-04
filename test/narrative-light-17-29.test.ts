import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { SCROLL_PRESETS, scrollPreset } from '../src/components/scroll-presets';
import { NARRATIVE_PRESETS, NARRATIVE_GROUPS, registerNarrativePresets, rankOrder, scatter, bucket } from '../src/components/scroll-presets-narrative';
import { AURA_SPECS, AURA_FX, AURA_TECH, AURA_HEAD, auraSource, auraColors, auraDpr, idleLight, hexToRgb, registerAuraPack } from '../src/components/fx2/aura';
import { EFFECT_PACKS } from '../src/components/fx2';
import { ALL_PLUGINS } from '../src/components/plugins';
import { bindEffect } from '../src/components/fx/registry';
import { scrollPresetAlpine, createScrollPresetStimulus } from '../src/components/frameworks/scroll';
import { anims, installComponentMocks } from './components-setup';

const read = (f: string) => readFileSync(f, 'utf8');
const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;

const NAMES = [
  'word-light', 'letter-cascade', 'line-unmask', 'word-focus', 'marker-sweep', 'tracking-settle', 'weight-ramp', 'outline-fill',
  'zigzag-in', 'column-wave', 'row-sweep', 'diagonal-wave', 'orbit-gather', 'center-burst', 'scatter-gather', 'domino-fall',
  'horizontal-pan', 'rounded-expand', 'split-columns', 'progress-rule', 'count-up', 'fly-through', 'curtain-lift', 'crossfade-sequence',
  'draw-then-fill', 'path-follow', 'dash-flow', 'bars-grow', 'donut-sweep', 'points-pop', 'rotate-assemble',
  'layer-explode', 'cube-roll', 'page-turn', 'pass-tilt', 'carousel-ring', 'two-face-flip',
  'inner-parallax', 'frame-zoom', 'before-after', 'mosaic-assemble',
];
const SHADERS = [
  'plasma', 'glitter-glint', 'stone-veins', 'ripple-pool', 'kinetic-dots', 'sdf-morph', 'light-leaks', 'ocean-swell', 'grid-tunnel',
  'silk-folds', 'woven-sheen', 'hex-pulse', 'cloud-sky', 'nebula', 'prism-bands', 'terrain-flight',
];

/** One fixture rich enough for any preset: text with emphasis, a counter, children, an SVG chart and a picture. */
const FIXTURE = `<h2>Light <em>travels</em> in <strong>straight</strong> lines <mark>until</mark> it doesn't.</h2>
<div class="row"><span data-mo-count="1280" data-mo-count-suffix="+">1,280+</span><span>b</span><span>c</span></div>
<svg viewBox="0 0 100 60"><path d="M0 50 L30 20 L60 35 L100 5" fill="none" stroke="black"/><rect x="5" y="30" width="8" height="30"/><circle cx="50" cy="30" r="20" fill="none" stroke="red" stroke-dasharray="40 126"/><circle cx="20" cy="40" r="2"/><g data-follow></g></svg>
<figure><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Pier at dusk"></figure>`;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (globalThis as any).ViewTimeline;
});

describe('17.29 narrative presets: helpers and registry', () => {
  it('ranks values into wave steps, scatters deterministically and buckets long lists', () => {
    expect(rankOrder([10, 30, 10.4, 50, 30.6], 2)).toEqual([0, 1, 0, 2, 1]);
    expect(rankOrder([])).toEqual([]);
    const a = Array.from({ length: 50 }, (_, i) => scatter(i, 3));
    expect(a.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(a).toEqual(Array.from({ length: 50 }, (_, i) => scatter(i, 3)));
    expect(new Set(a.map((v) => v.toFixed(3))).size).toBeGreaterThan(40);
    expect(bucket(5, 10, 40)).toBe(5);
    expect(bucket(199, 200, 40)).toBe(39);
    expect(new Set(Array.from({ length: 200 }, (_, i) => bucket(i, 200, 40))).size).toBe(40);
  });

  it('defines 41 distinct presets in six groups, none of them a 17.28 name, and registers them once', () => {
    expect(NARRATIVE_PRESETS.map((d) => d.name)).toEqual(NAMES);
    expect(new Set(NAMES).size).toBe(41);
    expect(Object.values(NARRATIVE_GROUPS).flat()).toEqual(NAMES);
    expect(Object.fromEntries(Object.entries(NARRATIVE_GROUPS).map(([k, v]) => [k, v.length]))).toEqual({ text: 8, grid: 8, layout: 8, svg: 7, '3d': 6, image: 4 });
    const before = Object.keys(SCROLL_PRESETS).filter((n) => !NAMES.includes(n));
    expect(before.length).toBeGreaterThanOrEqual(12);
    for (const d of NARRATIVE_PRESETS) {
      expect(d.description.length, d.name).toBeGreaterThan(40);
      expect(d.range.length, d.name).toBe(2);
    }
    expect(registerNarrativePresets()).toEqual(NAMES);
    expect(registerNarrativePresets()).toEqual(NAMES);
    for (const n of NAMES) expect(SCROLL_PRESETS[n], n).toBeTruthy();
  });
});

describe('17.29 narrative presets: behaviour', () => {
  beforeEach(() => {
    installComponentMocks();
    registerNarrativePresets();
  });
  const mount = (html = FIXTURE, tag = 'section') => {
    const el = document.createElement(tag);
    el.innerHTML = html;
    document.body.append(el);
    return el;
  };

  it('every preset starts, follows the scroll on the js engine and leaves the markup exactly as it found it', () => {
    for (const name of NAMES) {
      anims.length = 0;
      const el = mount();
      const html = el.outerHTML;
      const h = scrollPreset(el, name);
      expect(['js', 'static'], name).toContain(h.engine);
      expect(() => (window.dispatchEvent(new Event('scroll')), h.refresh()), name).not.toThrow();
      h.destroy();
      expect(el.outerHTML, name).toBe(html);
      expect(anims.every((a) => a.cancelled), name).toBe(true);
      el.remove();
    }
    expect(document.head.querySelector('[data-mo-scroll-added]')).toBeNull();
  });

  it('with reduced motion no preset changes the markup, and moving presets show their end state', () => {
    installComponentMocks({ reducedMotion: true });
    for (const name of NAMES) {
      const el = mount();
      const html = el.outerHTML;
      const h = scrollPreset(el, name);
      expect(el.outerHTML, name).toBe(html);
      for (const a of anims.filter((x) => !x.cancelled)) for (const k of a.keyframes) expect(Object.keys(k).filter((p) => !['offset', 'easing', 'opacity'].includes(p)), name).toEqual([]);
      h.destroy();
      el.remove();
    }
  });

  it('word-light splits the text into words that light up in order, capped at 40 steps, and puts the text back', () => {
    const words = Array.from({ length: 120 }, (_, i) => `w${i}`).join(' ');
    const el = mount(words, 'p');
    const h = scrollPreset(el, 'word-light');
    expect(anims.length).toBe(120);
    expect(anims.every((a) => a.el.classList.contains('usa-split-word'))).toBe(true);
    expect(Number(anims[0].keyframes[0].opacity)).toBeLessThan(0.5);
    expect(anims.at(-1)!.keyframes.at(-1)!.opacity).toBe(1);
    const starts = new Set(anims.map((a) => a.keyframes.find((k) => k.opacity !== anims[0].keyframes[0].opacity)?.offset));
    expect(starts.size).toBeLessThanOrEqual(41);
    h.destroy();
    expect(el.textContent).toBe(words);
    expect(el.querySelector('.usa-split-word')).toBeNull();
  });

  it('marker-sweep draws under the emphasis only, with a safe colour', () => {
    const el = mount();
    const h = scrollPreset(el, 'marker-sweep', { color: 'red;background:url(x)' });
    const marks = anims.map((a) => a.el.tagName.toLowerCase()).sort();
    expect(marks).toEqual(['em', 'mark', 'strong']);
    expect(anims[0].keyframes[0].backgroundSize).toBe('0% 42%');
    expect((el.querySelector('em') as HTMLElement).style.backgroundImage).not.toContain('url(');
    h.destroy();
  });

  it('weight-ramp goes from the start weight to the end weight, scaled by intensity', () => {
    const el = mount('Bold', 'h1');
    scrollPreset(el, 'weight-ramp', { from: 200, to: 900, intensity: 0.5 });
    expect(anims[0].keyframes[0].fontVariationSettings).toBe('"wght" 550');
    expect(anims[0].keyframes.at(-1)!.fontVariationSettings).toBe('"wght" 900');
  });

  it('grid orders: column-wave by x, row-sweep by y, diagonal-wave by x + y, center-burst from the middle', () => {
    const el = mount('<i></i><i></i><i></i><i></i>');
    const at = [rect(0, 0, 10, 10), rect(100, 0, 10, 10), rect(0, 100, 10, 10), rect(100, 100, 10, 10)];
    Array.from(el.children).forEach((c, i) => vi.spyOn(c, 'getBoundingClientRect').mockReturnValue(at[i]));
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(rect(0, 0, 110, 110));
    // where each tile starts moving: the last keyframe still holding its first pose
    const starts = () => anims.map((a) => Math.max(...a.keyframes.filter((k) => k.transform === a.keyframes[0].transform).map((k) => Number(k.offset ?? 0))));
    const run = (name: string) => {
      anims.length = 0;
      const h = scrollPreset(el, name, { stagger: 0.2 });
      const s = starts();
      h.destroy();
      return s;
    };
    const col = run('column-wave');
    expect(col[0]).toBe(col[2]);
    expect(col[1]).toBe(col[3]);
    expect(col[1]).toBeGreaterThan(col[0]);
    const row = run('row-sweep');
    expect(row[0]).toBe(row[1]);
    expect(row[2]).toBeGreaterThan(row[0]);
    const diag = run('diagonal-wave');
    expect(diag[1]).toBe(diag[2]);
    expect(diag[3]).toBeGreaterThan(diag[1]);
    expect(diag[1]).toBeGreaterThan(diag[0]);
    anims.length = 0;
    scrollPreset(el, 'center-burst');
    expect(String(anims[0].keyframes[0].transform)).toContain('translate(50.00px, 50.00px) scale(0.000)');
  });

  it('horizontal-pan moves the track by exactly its overflow', () => {
    const el = mount('<div class="frame"><div data-mo-track>wide</div></div>');
    const track = el.querySelector('[data-mo-track]') as HTMLElement;
    Object.defineProperty(track, 'scrollWidth', { value: 2400 });
    Object.defineProperty(track.parentElement!, 'clientWidth', { value: 1000 });
    scrollPreset(el, 'horizontal-pan');
    expect(anims[0].el).toBe(track);
    expect(anims[0].keyframes.at(-1)!.transform).toBe('translateX(-1400.00px)');
  });

  it('crossfade-sequence hands over child to child inside the range, and leaves them all showing with reduced motion', () => {
    const el = mount('<p>1</p><p>2</p><p>3</p>');
    const h = scrollPreset(el, 'crossfade-sequence');
    expect(anims.length).toBe(3);
    for (const a of anims) {
      const offs = a.keyframes.map((k) => k.offset as number);
      expect(offs).toEqual([...offs].sort((x, y) => x - y));
      expect(offs[0]).toBe(0);
      expect(offs.at(-1)).toBe(1);
    }
    expect([anims[0].keyframes[0].opacity, anims[0].keyframes.at(-1)!.opacity]).toEqual([1, 0]);
    expect([anims[2].keyframes[0].opacity, anims[2].keyframes.at(-1)!.opacity]).toEqual([0, 1]);
    expect(el.style.display).toBe('grid');
    h.destroy();
    expect(el.hasAttribute('style')).toBe(false);
    installComponentMocks({ reducedMotion: true });
    expect(scrollPreset(el, 'crossfade-sequence').engine).toBe('static');
  });

  it('count-up draws a counter beside the number, keeps the number for screen readers, and puts it back', () => {
    vi.stubGlobal('CSS', { supports: () => true, registerProperty: vi.fn() });
    const el = mount('<p>Sold <b data-mo-count="1280" data-mo-count-suffix="+">1,280+</b></p>');
    const b = el.querySelector('b')!;
    const h = scrollPreset(el, 'count-up');
    const shown = b.querySelector('[data-mo-scroll-added="count-up"]')!;
    expect(shown.getAttribute('aria-hidden')).toBe('true');
    expect(shown.getAttribute('data-suffix')).toBe('+');
    expect(b.querySelector('[data-mo-scroll-added="count-keep"]')!.textContent).toBe('1,280+');
    expect(document.head.querySelector('style[data-mo-scroll-added="count-up"]')).toBeTruthy();
    expect(anims[0].keyframes.map((k) => (k as any)['--mo-count'])).toEqual(['0', '1280']);
    h.destroy();
    expect(b.outerHTML).toBe('<b data-mo-count="1280" data-mo-count-suffix="+">1,280+</b>');
    expect(document.head.querySelector('[data-mo-scroll-added]')).toBeNull();
  });

  it('progress-rule adds one bar, ignores bad options and takes it away again', () => {
    const el = mount('<p>Long read</p>', 'article');
    const h = scrollPreset(el, 'progress-rule', { color: 'not a colour', top: '64px' });
    const bar = el.firstElementChild as HTMLElement;
    expect(bar.getAttribute('data-mo-scroll-added')).toBe('progress-rule');
    expect(bar.getAttribute('aria-hidden')).toBe('true');
    expect(bar.style.top).toBe('64px');
    expect(anims[0].el).toBe(bar);
    expect(anims[0].keyframes.at(-1)!.transform).toBe('scaleX(1)');
    h.destroy();
    expect(el.querySelector('[data-mo-scroll-added]')).toBeNull();
  });

  it('mosaic-assemble cuts the picture into tiles that hide nothing from assistive tech', () => {
    const el = mount('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Pier">', 'figure');
    const h = scrollPreset(el, 'mosaic-assemble', { cols: 5, rows: 2 });
    const grid = el.querySelector('[data-mo-scroll-added="mosaic"]')!;
    expect(grid.getAttribute('aria-hidden')).toBe('true');
    expect(grid.children.length).toBe(10);
    expect(anims.length).toBe(10);
    expect(el.querySelector('img')!.getAttribute('alt')).toBe('Pier');
    h.destroy();
    expect(el.querySelector('[data-mo-scroll-added]')).toBeNull();
  });

  it('two-face-flip turns the card when it can, and only fades the back in with reduced motion', () => {
    const el = mount('<div>Front</div><div>Back</div>', 'div');
    const h = scrollPreset(el, 'two-face-flip');
    expect(anims[0].el).toBe(el);
    expect(anims[0].keyframes.at(-1)!.transform).toBe('rotateY(180deg)');
    h.destroy();
    installComponentMocks({ reducedMotion: true });
    scrollPreset(el, 'two-face-flip');
    expect(anims[0].el.textContent).toBe('Back');
    expect(anims[0].keyframes.map((k) => k.opacity)).toEqual([0, 1]);
  });

  it('the narrative presets work through the data attribute like any other preset', async () => {
    const { applyScrollPresets } = await import('../src/components/scroll-presets');
    const el = mount('<p>a</p><p>b</p>');
    el.setAttribute('data-mo-scroll', 'zigzag-in');
    const off = applyScrollPresets(document);
    expect(anims.length).toBe(2);
    expect(String(anims[0].keyframes[0].transform)).toContain('translateX(-14.00%)');
    expect(String(anims[1].keyframes[0].transform)).toContain('translateX(14.00%)');
    off();
  });
});

describe('17.29 aura shaders', () => {
  beforeEach(() => installComponentMocks());

  it('sixteen distinct shaders, none reusing an existing effect name, all labelled as shaders', () => {
    expect(AURA_SPECS.map((s) => s.name)).toEqual(SHADERS);
    expect(AURA_FX.map((e) => e.name)).toEqual(SHADERS);
    const others = Object.entries(EFFECT_PACKS).filter(([k]) => k !== 'aura').flatMap(([, v]) => v.map((e) => e.name));
    for (const n of SHADERS) expect(others, n).not.toContain(n);
    expect(EFFECT_PACKS.aura).toBe(AURA_FX);
    expect(ALL_PLUGINS.map((p) => p.name)).toContain('aura');
    expect(Object.values(AURA_TECH).every((t) => t === 'shader')).toBe(true);
    for (const s of AURA_SPECS) expect(s.description, s.name).toMatch(/WebGL2 shader/);
  });

  it('every shader source is complete GLSL ES 3.0: balanced, declared, and writes the colour', () => {
    const uniforms = ['uRes', 'uTime', 'uPtr', 'uPtrOn', 'uC0', 'uC1', 'uC2', 'uScale', 'uQ', 'uTap'];
    for (const u of uniforms) expect(AURA_HEAD).toContain(u);
    const bodies = new Set<string>();
    for (const s of AURA_SPECS) {
      const src = auraSource(s);
      expect(src.startsWith('#version 300 es\n'), s.name).toBe(true);
      for (const [o, c] of [['(', ')'], ['{', '}'], ['[', ']']]) expect(src.split(o).length, `${s.name} ${o}${c}`).toBe(src.split(c).length);
      expect(src, s.name).toMatch(/col\s*=/);
      expect(src, s.name).not.toMatch(/gl_FragColor|texture2D|\bvarying\b|\battribute\b/);
      // every identifier starting with u + capital letter is a declared uniform
      for (const m of src.matchAll(/\bu[A-Z][A-Za-z0-9]*\b/g)) expect(uniforms, `${s.name}: ${m[0]}`).toContain(m[0]);
      bodies.add(s.body);
    }
    expect(bodies.size).toBe(16);
  });

  it('colours, resolution caps and the idle light', () => {
    expect(hexToRgb('#ff8000')).toEqual([1, 128 / 255, 0]);
    expect(hexToRgb('f80')).toEqual([1, 136 / 255, 0]);
    expect(hexToRgb('red')).toBeNull();
    expect(auraColors('#abc, nope #123456', ['#000000', '#111111', '#222222'])).toEqual(['#aabbcc', '#111111', '#123456']);
    expect(auraColors(['#fff'], ['#000000', '#111111', '#222222'])[0]).toBe('#ffffff');
    expect(auraColors(undefined, ['#000', '#111', '#222'])).toEqual(['#000000', '#111111', '#222222']);
    expect(auraDpr('low', 1, 3)).toBe(1);
    expect(auraDpr('ultra', 1, 3)).toBe(2.5);
    expect(auraDpr('high', 0.5, 3)).toBe(1);
    expect(auraDpr('low', 0.1, 1)).toBe(0.35);
    for (let t = 0; t < 60; t += 0.7) for (const v of idleLight(t)) expect(v > 0.1 && v < 0.9).toBe(true);
  });

  it('without WebGL2 each one paints a labelled CSS fallback behind the content and cleans up completely', () => {
    registerAuraPack();
    for (const name of SHADERS) {
      const el = document.createElement('div');
      el.innerHTML = '<button>Go</button>';
      document.body.append(el);
      const html = el.outerHTML;
      const off = bindEffect(el, name, { trigger: 'load' });
      expect(el.getAttribute('data-usa-fx-fallback'), name).toBe('css');
      expect(el.dataset.usaBackend, name).toBe('css');
      const layer = el.querySelector(`[data-usa-fx-layer="${name}-css"]`) as HTMLElement;
      expect(layer.getAttribute('aria-hidden'), name).toBe('true');
      expect(layer.style.zIndex, name).toBe('-1');
      expect(layer.style.pointerEvents, name).toBe('none');
      expect(el.style.isolation, name).toBe('isolate');
      expect(el.querySelector('button')!.textContent).toBe('Go');
      (off as () => void)();
      expect(el.outerHTML, name).toBe(html);
      el.remove();
    }
  });
});

describe('17.29 framework bindings', () => {
  beforeEach(() => {
    installComponentMocks();
    registerNarrativePresets();
  });

  it('Alpine plugin: x-scroll-preset is reactive, honours .once and cleans up', () => {
    let directive: any = null;
    scrollPresetAlpine({ directive: (name, fn) => ((directive = { name, fn }), undefined) });
    expect(directive.name).toBe('scroll-preset');
    const el = document.createElement('section');
    el.innerHTML = '<p>a</p><p>b</p>';
    document.body.append(el);
    let value: any = { preset: 'zigzag-in' };
    const effects: Array<() => void> = [];
    const cleanups: Array<() => void> = [];
    directive.fn(el, { expression: 'binding', modifiers: ['once'] }, {
      evaluateLater: () => (cb: (v: unknown) => void) => cb(value),
      effect: (f: () => void) => (effects.push(f), f()),
      cleanup: (f: () => void) => cleanups.push(f),
    });
    expect(anims.length).toBe(2);
    effects.forEach((f) => f());
    expect(anims.length).toBe(2); // same value: no restart
    value = 'row-sweep';
    effects.forEach((f) => f());
    expect(anims.slice(0, 2).every((a) => a.cancelled)).toBe(true);
    expect(anims.length).toBe(4);
    cleanups.forEach((f) => f());
    expect(anims.every((a) => a.cancelled)).toBe(true);
  });

  it('Stimulus controller: connect starts, value changes restart, disconnect removes', () => {
    class Controller {
      constructor(public element: Element) {}
    }
    const C = createScrollPresetStimulus(Controller as any);
    expect((C as any).values).toEqual({ preset: String, options: Object });
    const el = document.createElement('section');
    el.innerHTML = '<p>a</p><p>b</p><p>c</p>';
    document.body.append(el);
    const c: any = new C(el);
    c.presetValue = 'column-wave';
    c.optionsValue = { stagger: 0.1 };
    c.presetValueChanged(); // Stimulus may call this before connect: nothing happens yet
    expect(anims.length).toBe(0);
    c.connect();
    expect(anims.length).toBe(3);
    expect(c.handle.engine).toBe('js');
    c.optionsValue = { stagger: 0.2 };
    c.optionsValueChanged();
    expect(anims.length).toBe(6);
    c.refresh();
    c.disconnect();
    expect(c.handle).toBeNull();
    expect(anims.every((a) => a.cancelled)).toBe(true);
  });
});

describe('17.29 wiring: demo page, docs, package entries', () => {
  it('shows every preset and shader on the demo page and names them in the docs', () => {
    const page = read('showcase/narrative-light.html');
    const doc = read('docs/narrative-light-17-29.md');
    for (const n of NAMES) {
      expect(page, n).toContain(`data-preset="${n}"`);
      expect(doc, n).toContain(`\`${n}\``);
    }
    for (const n of SHADERS) expect(doc, n).toContain(`\`${n}\``);
    expect(page.match(/section class="scroll-demo" data-preset=/g)?.length).toBe(41);
    expect(page).toContain('../dist/components/fx-aura.js');
    expect(page).toContain('../dist/components/scroll-narrative.js');
    expect(page).toContain('registerNarrativePresets()');
    expect(doc).toContain('**WebGL2 shader**');
    expect(doc).toContain('data-usa-fx-fallback="css"');
    expect(read('showcase/index.html')).toContain('./narrative-light.html');
  });

  it('publishes both packs as package entries and lists the release everywhere', () => {
    const pkg = JSON.parse(read('package.json'));
    // this release or a later one
    expect(pkg.version.split('.').map(Number).reduce((a: number, n: number) => a * 1000 + n, 0)).toBeGreaterThanOrEqual(17029000);
    for (const p of ['./fx/aura', './scroll-presets/narrative']) expect(pkg.exports[p], p).toBeTruthy();
    expect(read('CHANGELOG.md')).toContain('## [17.29.0]');
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/narrative-light.html');
    const skill = read('skills/motionary/SKILL.md');
    expect(skill).toContain('registerNarrativePresets()');
    expect(skill).toContain('motionary/fx/aura');
  });
});
