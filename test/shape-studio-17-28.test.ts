import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { defineWidgets, WIDGETS } from '../src/components/widgets';
import {
  adaptiveRadius, nestedRadius, parseCorners, squirclePath, parseHex, toHex, mixColor, parseStops, stopsText, gradientCss,
  colorAt, rubberBand, parsePoints, normalizePoints, monotoneCurve, curveTable, composeTables, mixTables, TONE_PRESETS,
  faderToDb, dbToFader, dbToGain, gainToDb, dbText, meterStep, peakStep, panGains, panText, audible, parseChannels,
  precisionGain, edgeNumber, loupeSpot, gridMove, pencilLoop, parseShots, totalDuration, shotAt, shotStart, timecode,
  shotMove,
} from '../src/components/widgets/shape-kit-28';
import {
  parseEdge, edgeTop, rangeProgress, staggerFrames, mapEasing, rippleOrder, SCROLL_PRESETS, registerScrollPreset,
  scrollPreset, optionsFromAttributes, applyScrollPresets,
} from '../src/components/scroll-presets';
import {
  toBinding, bindingKey, attachScrollPreset, createScrollPresetHook, vScrollPreset, useScrollPresetVue, scrollPresetAction,
  scrollPresetDirective, ScrollPresetController,
} from '../src/components/frameworks/scroll';
import { FIELD_FX, FIELD_TECH, QUALITY, qualityLevel, inkDrop, tineLine, entryEdge, edgeClip, registerFieldPack } from '../src/components/fx2/field';
import { bindEffect } from '../src/components/fx/registry';
import { safeMediaUrl } from '../src/components/widgets/spatial-kit-27';
import { components as cat } from '../showcase/catalog/shape-studio.js';
import { COLLECTIONS } from '../showcase/home-collections.js';
import { RELEASE_COMPONENTS } from '../showcase/catalog-components.js';
import { anims, installComponentMocks } from './components-setup';

const TAGS = ['squircle', 'gradient-editor', 'tone-curve', 'audio-mixer', 'contact-sheet', 'storyboard'];
const PRESETS = [
  'rise-stagger', 'tilt-in', 'blur-focus', 'mask-wipe', 'fade-through', 'ripple-grid', 'fan-out', 'drift-rows', 'counter-scale',
  'spin-in', 'outline-draw', 'sticky-stack',
];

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
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const read = (f: string) => readFileSync(f, 'utf8');
const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (globalThis as any).ViewTimeline;
});

/** Frames on demand: requestAnimationFrame queues, flush() runs what is queued (and what those queue, a few rounds). */
function manualFrames() {
  const q: FrameRequestCallback[] = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => (q.push(cb), q.length));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  return () => {
    for (let round = 0; round < 4 && q.length; round++) q.splice(0).forEach((cb) => cb(performance.now()));
  };
}

describe('17.28 shape & studio helpers', () => {
  it('shape: adaptive and nested radii, corner lists and continuous-corner paths', () => {
    expect([adaptiveRadius(100, 50), adaptiveRadius(1000, 1000), adaptiveRadius(10, 10), adaptiveRadius(NaN, 5)]).toEqual([8, 44, 4, 0]);
    // an inner surface takes the outer radius minus the gap, never below its floor
    expect([nestedRadius(24, 8), nestedRadius(6, 10), nestedRadius(6, 10, 4)]).toEqual([16, 0, 4]);
    expect([parseCorners('12'), parseCorners('4 8'), parseCorners('1 2 3 4'), parseCorners('auto'), parseCorners('')]).toEqual([[12, 12, 12, 12], [4, 8, 4, 8], [1, 2, 3, 4], null, null]);
    // no smoothing is a plain rounded rectangle; smoothing starts the curve earlier along the edge
    expect(squirclePath(100, 60, 12, 0).startsWith('M12 0L88 0')).toBe(true);
    const smooth = squirclePath(100, 60, 12, 0.6);
    expect(smooth.startsWith('M19.2 0L80.8 0')).toBe(true);
    expect(smooth.endsWith('Z')).toBe(true);
    // a radius too large for the box is limited to half the short side
    expect(squirclePath(40, 20, 999, 0.6).startsWith('M10 0L30 0')).toBe(true);
  });

  it('colour and gradients: hex, OKLab mixing, stops, CSS and the rubber band', () => {
    expect([parseHex('#fff'), parseHex('#12abef'), parseHex('nope'), toHex({ r: 255, g: 0, b: 128 })]).toEqual([{ r: 255, g: 255, b: 255 }, { r: 18, g: 171, b: 239 }, null, '#ff0080']);
    expect([mixColor('#000000', '#ffffff', 0), mixColor('#000000', '#ffffff', 1)]).toEqual(['#000000', '#ffffff']);
    // red and blue meet in a clear violet in OKLab, not the muddy grey of an sRGB average
    expect(mixColor('#ff0000', '#0000ff', 0.5)).toBe('#8c53a2');
    expect(parseStops('#ff5f6d 0, #ffc371 100, #000 150')).toEqual([{ color: '#ff5f6d', pos: 0 }, { color: '#ffc371', pos: 100 }, { color: '#000000', pos: 100 }]);
    expect(stopsText(parseStops('#ffc371 100, #ff5f6d 0'))).toBe('#ff5f6d 0, #ffc371 100');
    const two = parseStops('#ff5f6d 0, #ffc371 100');
    expect(gradientCss('linear', 90, two)).toBe('linear-gradient(90deg, #ff5f6d 0%, #ffc371 100%)');
    expect(gradientCss('radial', 90, two)).toBe('radial-gradient(circle at 50% 50%, #ff5f6d 0%, #ffc371 100%)');
    expect(gradientCss('conic', 45, two)).toBe('conic-gradient(from 45deg at 50% 50%, #ff5f6d 0%, #ffc371 100%)');
    const bw = parseStops('#000000 0, #ffffff 100');
    expect([colorAt(bw, 0), colorAt(bw, 100), colorAt(bw, -5)]).toEqual(['#000000', '#ffffff', '#000000']);
    expect(rubberBand(0, 44)).toBe(0);
    expect(rubberBand(1000, 44)).toBeLessThan(44);
    expect(rubberBand(1000, 44)).toBeCloseTo(40.7407, 3);
    expect(rubberBand(-10, 44)).toBeCloseTo(-rubberBand(10, 44), 9);
  });

  it('curves: parsing, ordering, a monotone spline and lookup tables', () => {
    expect(parsePoints('0,0 0.5,0.7 1,1 x')).toEqual([{ x: 0, y: 0 }, { x: 0.5, y: 0.7 }, { x: 1, y: 1 }]);
    expect(normalizePoints([{ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, { x: 0.505, y: 2 }, { x: 1, y: 1 }])).toEqual([{ x: 0, y: 0 }, { x: 0.505, y: 1 }, { x: 1, y: 1 }]);
    const c = monotoneCurve(parsePoints('0,0 0.25,0.2 0.75,0.9 1,1'));
    expect([c(0), c(0.25), c(0.75), c(1), c(-1), c(2)]).toEqual([0, 0.2, 0.9, 1, 0, 1]);
    // never overshoots: rising points give a curve that only rises
    let prev = -1;
    for (let i = 0; i <= 100; i++) {
      const v = c(i / 100);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-12);
      prev = v;
    }
    expect(curveTable(TONE_PRESETS.linear, 5)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(curveTable(TONE_PRESETS.invert, 3)).toEqual([1, 0.5, 0]);
    expect(composeTables([0, 0.5, 1], [1, 0.5, 0])).toEqual([1, 0.5, 0]);
    expect(mixTables([0, 0], [1, 2], 0.5)).toEqual([0.5, 1]);
    expect(Object.keys(TONE_PRESETS)).toEqual(expect.arrayContaining(['linear', 'contrast', 'fade', 'invert']));
  });

  it('audio: fader law, gains, readouts, meter ballistics, pan and solo', () => {
    expect([faderToDb(0), faderToDb(0.75), faderToDb(1)]).toEqual([-Infinity, 0, 6]);
    expect([dbToFader(0), dbToFader(-Infinity), dbToFader(6)]).toEqual([0.75, 0, 1]);
    for (const p of [0.1, 0.3, 0.5, 0.75, 0.9]) expect(dbToFader(faderToDb(p))).toBeCloseTo(p, 4);
    expect([dbToGain(0), dbToGain(-Infinity), gainToDb(1), gainToDb(0)]).toEqual([1, 0, 0, -Infinity]);
    expect(dbToGain(-6)).toBeCloseTo(0.5012, 4);
    expect([dbText(0), dbText(3), dbText(-12.34), dbText(-Infinity)]).toEqual(['0.0', '+3.0', '−12.3', '−∞']);
    // a quick rise, a slower fall
    expect(meterStep(0, 1, 0.01)).toBeCloseTo(0.6321, 4);
    expect(meterStep(1, 0, 0.3)).toBeCloseTo(0.3679, 4);
    expect(meterStep(0.5, 0.5, 1)).toBe(0.5);
    expect(peakStep(0, 0, 0.8, 0.1)).toEqual([0.8, 0]);
    expect(peakStep(0.8, 0.5, 0.2, 0.1)).toEqual([0.8, 0.6]);
    const [p, held] = peakStep(0.8, 1.3, 0.2, 0.1);
    expect(p).toBeCloseTo(0.74, 9);
    expect(held).toBeCloseTo(1.4, 9);
    // equal power: the centre is −3 dB on each side
    expect(panGains(0)[0]).toBeCloseTo(Math.SQRT1_2, 9);
    expect(panGains(-1)).toEqual([1, 0]);
    expect(panGains(1)[1]).toBe(1);
    expect([panText(0), panText(-0.5), panText(1)]).toEqual(['C', 'L50', 'R100']);
    expect(audible([{ mute: false, solo: false }, { mute: true, solo: false }])).toEqual([true, false]);
    expect(audible([{ mute: false, solo: true }, { mute: false, solo: false }])).toEqual([true, false]);
    expect(parseChannels('[{"name":"Vox","db":-3},{"name":"","pan":5}]')).toEqual([
      { name: 'Vox', db: -3, pan: 0, mute: false, solo: false },
      { name: '', db: 0, pan: 1, mute: false, solo: false },
    ]);
    expect(parseChannels('nope')).toEqual([]);
    expect([precisionGain(0), precisionGain(5)]).toEqual([0.25, 1]);
    expect(precisionGain(0.2)).toBeGreaterThan(0.25);
  });

  it('film and story: edge numbers, the loupe, grid keys, shots and timecode', () => {
    expect([edgeNumber(0), edgeNumber(4, 10), edgeNumber(-3, 1)]).toEqual(['1', '14', '1']);
    expect(loupeSpot(10, 10, 300, 200, 100)).toEqual({ left: -40, top: -40 });
    expect(['ArrowRight', 'ArrowLeft', 'ArrowDown'].map((k) => gridMove(0, k, 12, 6))).toEqual([1, 0, 6]);
    expect([gridMove(8, 'ArrowDown', 12, 6), gridMove(5, 'Home', 12, 6), gridMove(5, 'End', 12, 6), gridMove(3, 'x', 12, 6)]).toEqual([8, 0, 11, -1]);
    expect(pencilLoop(100, 60).startsWith('M')).toBe(true);
    const shots = parseShots('[{"title":"A","duration":2,"src":"javascript:x","move":"in"},{"title":"B","duration":3}]', safeMediaUrl);
    expect(shots.map((s) => [s.title, s.duration, s.src])).toEqual([['A', 2, ''], ['B', 3, '']]);
    expect(parseShots('nope', safeMediaUrl)).toEqual([]);
    expect(totalDuration(shots)).toBe(5);
    expect([shotAt(shots, 0), shotAt(shots, 2.5), shotAt([], 1)]).toEqual([{ index: 0, local: 0, start: 0 }, { index: 1, local: 0.5, start: 2 }, { index: -1, local: 0, start: 0 }]);
    expect([shotStart(shots, 0), shotStart(shots, 1)]).toEqual([0, 2]);
    expect([timecode(0), timecode(61.5, 24), timecode(3725.04, 25)]).toEqual(['00:00:00:00', '00:01:01:12', '01:02:05:01']);
    expect(shotMove('in', 0)).toEqual({ scale: 1, x: 0, y: 0 });
    expect(shotMove('in', 1).scale).toBeCloseTo(1.08, 9);
    expect(shotMove('left', 1).x).toBe(-4);
    expect(shotMove('none', 0.5)).toEqual({ scale: 1, x: 0, y: 0 });
  });

  it('scroll ranges: edges, progress, stagger, easing and ripple order', () => {
    expect([parseEdge('entry 25%'), parseEdge('exit'), parseEdge('40%'), parseEdge('junk words')]).toEqual([['entry', 0.25], ['exit', 0], ['cover', 0.4], ['cover', 0]]);
    // a 200 px box in an 800 px viewport, the same geometry as CSS view timelines
    expect(['cover 0%', 'cover 100%', 'entry 100%', 'exit 0%', 'exit 100%', 'contain 50%'].map((e) => edgeTop(e, 200, 800))).toEqual([800, -200, 600, 0, -200, 300]);
    // taller than the viewport: entry ends and exit starts where the box fills the screen
    expect([edgeTop('entry 100%', 1000, 800), edgeTop('exit 0%', 1000, 800)]).toEqual([0, -200]);
    expect([800, 300, -200, 900, -5000].map((top) => rangeProgress(top, 200, 800, 'cover 0%', 'cover 100%'))).toEqual([0, 0.5, 1, 0, 1]);
    expect(rangeProgress(700, 200, 800, 'entry 0%', 'entry 100%')).toBe(0.5);
    expect(staggerFrames([{ opacity: 0 }, { opacity: 1 }], 1, 3, 0.1, 'ease-out')).toEqual([
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: 0.1, easing: 'ease-out' },
      { opacity: 1, offset: 0.9, easing: 'linear' },
      { opacity: 1, offset: 1 },
    ]);
    expect(staggerFrames([{ opacity: 0 }, { opacity: 1 }], 0, 1, 0.1)).toEqual([{ opacity: 0, offset: 0, easing: 'linear' }, { opacity: 1, offset: 1, easing: 'linear' }]);
    // only real CSS easings get through; a function means the js engine
    expect([mapEasing('ease-out'), mapEasing('cubic-bezier(.2,0,0,1)'), mapEasing('steps(4)'), mapEasing('evil()'), mapEasing(() => 1), mapEasing(undefined)]).toEqual(['ease-out', 'cubic-bezier(.2,0,0,1)', 'steps(4)', 'linear', null, 'linear']);
    expect(rippleOrder([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 20, y: 0 }])).toEqual([1, 0, 1]);
    expect(Object.keys(SCROLL_PRESETS)).toEqual(PRESETS);
    for (const d of Object.values(SCROLL_PRESETS)) {
      expect(d.description.length, d.name).toBeGreaterThan(20);
      expect(d.range.length).toBe(2);
    }
  });

  it('field effects: quality levels, marbling maths, entry edges and honest labels', () => {
    expect([qualityLevel('high'), qualityLevel('ultra'), qualityLevel('bogus')]).toEqual(['high', 'ultra', 'medium']);
    expect([qualityLevel('auto', { saveData: true }), qualityLevel('auto', { cores: 8, memory: 8 }), qualityLevel('auto', { cores: 2, memory: 2 }), qualityLevel('auto', {})]).toEqual(['low', 'high', 'low', 'medium']);
    expect(Object.values(QUALITY).map((q) => q.dpr)).toEqual([1, 1.5, 2, 2.5]);
    // a drop of radius 5 pushes a point 10 away out to sqrt(10² + 5²)
    expect(inkDrop(10, 0, 0, 0, 5)[0]).toBeCloseTo(Math.hypot(10, 5), 9);
    expect(inkDrop(10, 0, 0, 0, 5)[1]).toBe(0);
    const t = tineLine(0, 5, 0, 0, 1, 0, 10, 4);
    expect(t[0]).toBeCloseTo(4.2045, 4);
    expect(t[1]).toBe(5);
    expect([entryEdge(0, 50, 100, 100), entryEdge(100, 50, 100, 100), entryEdge(50, 0, 100, 100), entryEdge(50, 100, 100, 100)]).toEqual(['left', 'right', 'top', 'bottom']);
    expect(['left', 'right', 'top', 'bottom'].map((e) => edgeClip(e as any))).toEqual(['inset(0 100% 0 0)', 'inset(0 0 0 100%)', 'inset(0 0 100% 0)', 'inset(100% 0 0 0)']);
    expect(FIELD_FX.map((d) => [d.name, d.kind])).toEqual([
      ['marbling', 'background'], ['moire-field', 'background'], ['caustics', 'background'], ['chromatic-split', 'hover'], ['directional-hover', 'hover'], ['surface-dent', 'click'],
    ]);
    expect(FIELD_FX.find((d) => d.name === 'chromatic-split')!.reduced).toBe('skip');
    // exactly one real shader, and the docs say which are approximations
    expect(FIELD_TECH).toEqual({ marbling: 'canvas', 'moire-field': 'css', caustics: 'shader', 'chromatic-split': 'css', 'directional-hover': 'css', 'surface-dent': 'css' });
    const doc = read('docs/shape-studio-17-28.md');
    expect(doc).toContain('**WebGL2 shader**');
    expect(doc).toContain('CSS (an approximation, no shader)');
    for (const d of FIELD_FX) expect(doc).toContain(`\`${d.name}\``);
  });
});

describe('17.28 shape & studio widgets', () => {
  beforeEach(() => {
    installComponentMocks({ reducedMotion: true });
    defineWidgets('17.28');
  });

  it('registers six widgets under 17.28 with mo-* and usa-* names', () => {
    expect(Object.keys(WIDGETS['17.28']).sort()).toEqual(TAGS.map((t) => `usa-${t}`).sort());
    for (const name of TAGS) {
      expect(customElements.get('mo-' + name)).toBeTruthy();
      expect(customElements.get('usa-' + name)).toBeTruthy();
    }
  });

  it('lists every part in the catalog, the Store, the demo page, the home tab, the docs and the READMEs', () => {
    expect(cat.map((c: any) => c.id).sort()).toEqual([...TAGS].sort());
    const page = read('showcase/shape-studio.html');
    const doc = read('docs/shape-studio-17-28.md');
    const store = new Set((RELEASE_COMPONENTS as any[]).map((c) => c.id));
    for (const c of cat as any[]) {
      expect(c.since).toBe('17.28');
      expect(c.entry).toBe('widgets');
      expect(c.inspiration).toBeUndefined();
      expect(store.has(c.id), c.id).toBe(true);
      expect(page).toContain(`<mo-${c.id}`);
      expect(doc).toContain(`mo-${c.id}`);
    }
    expect(page).not.toContain('dist/components/widgets.js'); // round 16: each part from its own entry
    expect(page).toContain("from '../dist/widgets/");
    expect(page).toContain('<script type="module" src="./code-drawer.js" data-auto></script>');
    expect(page.match(/<output class="log"/g)?.length).toBe(6);
    expect(page).toContain('../dist/components/fx-field.js');
    expect(page).toContain('../dist/components/scroll-presets.js');
    for (const p of PRESETS) expect(page, p).toContain(p);
    expect(read('showcase/index.html')).toContain('./shape-studio.html');
    const tab = (COLLECTIONS as any[]).find((c) => c.id === 'shape-studio');
    expect((COLLECTIONS as any[])[7]).toBe(tab);
    expect(tab.page).toBe('./shape-studio.html');
    expect(tab.since).toBe('17.28');
    expect(tab.items.length).toBe(6);
    expect(tab.items.every(Boolean)).toBe(true);
    for (const f of ['README.md', 'README_zh.md', 'README_ja.md']) expect(read(f), f).toContain('showcase/shape-studio.html');
    expect(read('CHANGELOG.md')).toContain('17.28 components');
    expect(read('skills/motionary/SKILL.md')).toContain('mo-squircle');
    expect(read('skills/motionary/SKILL.md')).toContain("defineWidgets('17.28')");
    const pkg = JSON.parse(read('package.json'));
    for (const p of ['./fx/field', './scroll-presets', './scroll-presets/bindings']) expect(pkg.exports[p], p).toBeTruthy();
  });

  it('remounts every catalog example cleanly', () => {
    for (const c of cat as any[]) {
      const box = document.createElement('div');
      box.innerHTML = c.usage;
      document.body.append(box);
      const el = box.querySelector(`mo-${c.id}`) as HTMLElement;
      expect(el, c.id).toBeTruthy();
      const count = el.querySelectorAll('*').length;
      const text = el.textContent;
      el.remove();
      box.prepend(el);
      expect(el.querySelectorAll('*').length, c.id).toBe(count);
      expect(el.textContent, c.id).toBe(text);
      box.remove();
    }
  });

  it('squircle draws a real outline, clips its content, names itself only when labelled and gives its children back', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.closest('mo-squircle[nested]') ? rect(10, 10, 180, 80) : rect(0, 0, 200, 100);
    });
    const el = document.createElement('mo-squircle') as any;
    el.setAttribute('radius', 'auto');
    el.setAttribute('label', 'Card');
    el.innerHTML = '<img alt="cover" src="cover.png"><mo-squircle nested></mo-squircle>';
    const shapes: any[] = [];
    el.addEventListener('usa:shape', (e: Event) => e.target === el && shapes.push((e as CustomEvent).detail));
    document.body.append(el);
    const root = el.querySelector('.usa-sq') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Card');
    expect(root.tabIndex).toBe(0);
    expect(el.querySelector('svg.usa-sq-shape')!.getAttribute('aria-hidden')).toBe('true');
    // auto: 0.16 of the shorter side
    expect(el.radius).toBe(16);
    expect(el.dataset.radius).toBe('16.0');
    expect(el.path.startsWith('M')).toBe(true);
    expect(el.querySelector('.usa-sq-fill')!.getAttribute('d')).toBe(el.path);
    expect((el.querySelector('.usa-sq-content') as HTMLElement).style.clipPath).toContain('path(');
    expect(shapes[0]).toEqual({ radius: 16, smoothing: 0.6, width: 200, height: 100 });
    // nested: the outer radius minus the 10 px gap
    const inner = el.querySelector('mo-squircle[nested]') as any;
    expect(inner.radius).toBe(6);
    expect(inner.querySelector('.usa-sq')!.hasAttribute('role')).toBe(false);
    // reduced motion: a morph lands at once
    el.morph(40);
    expect(el.radius).toBe(40);
    el.morph();
    expect(el.radius).toBe(16);
    expect(mount<any>('<mo-squircle radius="12 4"></mo-squircle>').radius).toBe(12);
    el.remove();
    expect(el.querySelector('.usa-sq')).toBeNull();
    expect([...el.children].map((c: Element) => c.localName)).toEqual(['img', 'mo-squircle']);
    expect(el.dataset.radius).toBeUndefined();
  });

  it('gradient-editor moves, adds and removes stops from the keyboard, switches kind and turns the angle', () => {
    const el = mount<any>('<mo-gradient-editor stops="#ff5f6d 0, #ffc371 100" kind="linear" angle="90" label="Fill"></mo-gradient-editor>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-grad') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Fill');
    expect(el.value).toBe('linear-gradient(90deg, #ff5f6d 0%, #ffc371 100%)');
    expect(el.querySelector('.usa-grad-code')!.textContent).toBe('background: linear-gradient(90deg, #ff5f6d 0%, #ffc371 100%);');
    let stops = [...el.querySelectorAll('.usa-grad-stop')] as HTMLElement[];
    expect(stops.map((s) => s.getAttribute('role'))).toEqual(['slider', 'slider']);
    expect(stops.map((s) => s.tabIndex)).toEqual([0, -1]);
    expect(stops[0].getAttribute('aria-valuetext')).toBe('Stop 1, #ff5f6d at 0%');
    // two stops is the minimum: Remove is off
    const [add, remove] = [...el.querySelectorAll('.usa-grad-controls > .usa-sk-btn')] as HTMLButtonElement[];
    expect(remove.disabled).toBe(true);
    stops[0].focus();
    key(stops[0], 'ArrowRight', { shiftKey: true });
    expect(changes.at(-1).stops[0]).toEqual({ color: '#ff5f6d', pos: 10 });
    expect(changes.at(-1).css).toBe('linear-gradient(90deg, #ff5f6d 10%, #ffc371 100%)');
    // adding mixes the colour at that point
    el.addStop(50);
    expect(el.stopList.length).toBe(3);
    expect(el.stopList[1].pos).toBe(50);
    expect(parseHex(el.stopList[1].color)).toBeTruthy();
    expect(remove.disabled).toBe(false);
    expect(el.querySelector('.usa-sk-sr')!.textContent).toBe('Added a stop at 50%');
    stops = [...el.querySelectorAll('.usa-grad-stop')] as HTMLElement[];
    key(stops[1], 'Delete');
    expect(el.stopList.map((s: any) => s.pos)).toEqual([10, 100]);
    // the kinds are a radio group that follows the arrow keys
    const kinds = [...el.querySelectorAll('.usa-grad-kind')] as HTMLButtonElement[];
    expect(kinds.map((b) => b.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
    key(kinds[0], 'ArrowRight');
    expect(changes.at(-1).kind).toBe('radial');
    expect(el.querySelector('.usa-grad-dial')!.getAttribute('aria-disabled')).toBe('true');
    kinds[2].click();
    const dial = el.querySelector('.usa-grad-dial') as HTMLElement;
    key(dial, 'PageUp');
    expect(changes.at(-1)).toMatchObject({ kind: 'conic', angle: 135 });
    expect(dial.getAttribute('aria-valuetext')).toBe('135°');
    key(dial, 'Home');
    expect(el.value.startsWith('conic-gradient(from 0deg')).toBe(true);
    // set() keeps at least two stops and ignores bad colours
    el.setStops([{ color: '#000000', pos: 0 }]);
    expect(el.stopList.length).toBe(2);
    el.setStops('#111111 0, #eeeeee 40, #222222 100');
    expect(el.stopList.length).toBe(3);
    expect(add.disabled).toBe(false);
  });

  it('tone-curve applies a real SVG table filter, edits points from the keyboard and restores the picture', () => {
    document.body.insertAdjacentHTML('beforeend', '<img id="t" alt="other" src="b.png" style="filter: blur(1px)">');
    const el = mount<any>('<mo-tone-curve points="0,0 0.5,0.5 1,1" for="t" label="Curve"><img alt="harbour" src="a.png"></mo-tone-curve>');
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-tone') as HTMLElement;
    expect(root.getAttribute('role')).toBe('group');
    expect(root.getAttribute('aria-label')).toBe('Curve');
    const filter = el.querySelector('filter') as SVGFilterElement;
    expect(el.filter).toBe(`url(#${filter.id})`);
    expect((el.querySelector('.usa-tone-picture') as HTMLElement).style.filter).toBe(el.filter);
    expect((document.getElementById('t') as HTMLElement).style.filter).toBe(el.filter);
    const funcR = el.querySelector('feFuncR') as Element;
    expect(funcR.getAttribute('type')).toBe('table');
    let values = funcR.getAttribute('tableValues')!.split(' ');
    expect(values.length).toBe(33);
    expect([values[0], values[32]]).toEqual(['0.0000', '1.0000']);
    const points = [...el.querySelectorAll('.usa-tone-point')] as HTMLElement[];
    expect(points.length).toBe(3);
    expect(points[1].getAttribute('aria-valuetext')).toBe('Point 2: in 50%, out 50%');
    points[1].focus();
    key(points[1], 'ArrowUp', { shiftKey: true });
    expect(changes.at(-1).points.rgb).toBe('0,0 0.5,0.6 1,1');
    key(points[1], 'Delete');
    expect(el.querySelectorAll('.usa-tone-point').length).toBe(2);
    expect(el.querySelector('.usa-sk-sr')!.textContent).toBe('Removed a point');
    // the end points stay
    key(el.querySelector('.usa-tone-point') as HTMLElement, 'Delete');
    expect(el.querySelectorAll('.usa-tone-point').length).toBe(2);
    // reduced motion: a preset lands at once
    el.preset('invert');
    values = funcR.getAttribute('tableValues')!.split(' ');
    expect([values[0], values[32]]).toEqual(['1.0000', '0.0000']);
    expect(el.tables.r[0]).toBe(1);
    // channels are a radio group
    const tabs = [...el.querySelectorAll('.usa-tone-tab')] as HTMLButtonElement[];
    expect(tabs.map((b) => b.dataset.channel)).toEqual(['rgb', 'r', 'g', 'b']);
    key(tabs[0], 'ArrowRight');
    expect(changes.at(-1).channel).toBe('r');
    expect(tabs[1].getAttribute('aria-checked')).toBe('true');
    el.setPoints('0,0.2 1,0.8', 'g');
    expect(el.tables.g[0]).toBeCloseTo(0.8, 4); // composed with the inverted master
    el.reset();
    expect(el.tables.r[0]).toBe(0);
    el.remove();
    expect([...el.children].map((c: Element) => c.localName)).toEqual(['img']);
    expect((document.getElementById('t') as HTMLElement).style.filter).toBe('blur(1px)');
  });

  it('audio-mixer speaks levels in dB, moves faders and pan from the keyboard, mutes, solos and recalls scenes', () => {
    const el = mount<any>(`<mo-audio-mixer channels='[{"name":"Vox","db":0},{"name":"Gtr","db":-6,"pan":-0.5}]' label="Desk"></mo-audio-mixer>`);
    const changes = events(el, 'change');
    const root = el.querySelector('.usa-mix') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBe('Desk');
    expect((el.querySelector('.usa-mix-demo') as HTMLElement).hidden).toBe(true);
    const strips = [...el.querySelectorAll('.usa-mix-strip')] as HTMLElement[];
    expect(strips.map((s) => s.getAttribute('aria-label'))).toEqual(['Vox', 'Gtr', 'Master']);
    const faders = strips.map((s) => s.querySelector('.usa-mix-fader') as HTMLElement);
    expect(faders.map((f) => f.getAttribute('aria-valuenow'))).toEqual(['0', '-6', '0']);
    expect(faders[1].getAttribute('aria-label')).toBe('Gtr level');
    expect(faders[1].getAttribute('aria-valuetext')).toBe('−6.0 dB');
    // the master has no pan and no keys
    expect(strips[2].querySelector('.usa-mix-knob')).toBeNull();
    expect(strips[2].querySelector('.usa-mix-mute')).toBeNull();
    const knob = strips[1].querySelector('.usa-mix-knob') as HTMLElement;
    expect(knob.getAttribute('aria-valuetext')).toBe('L50');
    key(faders[0], 'PageDown');
    expect(changes.at(-1).channels[0].db).toBe(-3);
    key(faders[0], 'End');
    expect(faders[0].getAttribute('aria-valuenow')).toBe('-96');
    expect(strips[0].querySelector('.usa-mix-db')!.textContent).toBe('−∞');
    key(faders[0], 'Home');
    expect(changes.at(-1).channels[0].db).toBe(0);
    key(knob, 'Home');
    expect(knob.getAttribute('aria-valuetext')).toBe('C');
    key(knob, 'ArrowRight');
    expect(changes.at(-1).channels[1].pan).toBe(0.05);
    const mute = strips[0].querySelector('.usa-mix-mute') as HTMLButtonElement;
    expect(mute.getAttribute('aria-label')).toBe('Mute Vox');
    mute.click();
    expect(mute.getAttribute('aria-pressed')).toBe('true');
    expect(strips[0].hasAttribute('data-silent')).toBe(true);
    mute.click();
    // S on a strip solos it; the others fall silent
    key(strips[1], 's');
    expect(strips[1].querySelector('.usa-mix-solo')!.getAttribute('aria-pressed')).toBe('true');
    expect(strips.slice(0, 2).map((s) => s.hasAttribute('data-silent'))).toEqual([true, false]);
    // reduced motion: recall lands at once and reports once
    const before = changes.length;
    el.recall([-3, { db: -12, pan: 0.5 }]);
    expect(changes.length).toBe(before + 1);
    expect(el.channelList[0].db).toBeCloseTo(-3, 6);
    expect(el.channelList[1].db).toBeCloseTo(-12, 6);
    expect(el.channelList[1].pan).toBe(0.5);
    el.remove();
    expect(el.querySelector('.usa-mix')).toBeNull();
    expect(el.channelList).toEqual([]);
  });

  it('contact-sheet is a list box: picks, rejects and opens frames from the keyboard and refuses unsafe pictures', () => {
    const el = mount<any>('<mo-contact-sheet per-strip="3" label="Roll"><img src="1.jpg" alt="Pier"><img src="2.jpg" alt="Gulls"><img src="javascript:alert(1)" alt="bad"><img src="4.jpg" alt=""></mo-contact-sheet>');
    const changes = events(el, 'change');
    const opened = events(el, 'open');
    const list = el.querySelector('.usa-sheet-list') as HTMLElement;
    expect(list.getAttribute('role')).toBe('listbox');
    expect(list.getAttribute('aria-multiselectable')).toBe('true');
    expect(list.getAttribute('aria-label')).toBe('Roll');
    const cells = [...el.querySelectorAll('.usa-sheet-frame')] as HTMLElement[];
    expect(cells.length).toBe(3);
    expect(cells.map((c) => c.getAttribute('aria-label'))).toEqual(['Frame 1, Pier', 'Frame 2, Gulls', 'Frame 3']);
    expect(cells.map((c) => c.querySelector('.usa-sheet-edge')!.textContent)).toEqual(['1', '2', '3']);
    list.focus();
    list.dispatchEvent(new FocusEvent('focus'));
    expect(list.getAttribute('aria-activedescendant')).toBe(cells[0].id);
    key(list, ' ');
    expect(changes.at(-1)).toEqual({ picks: [0], rejects: [] });
    expect(cells[0].getAttribute('aria-selected')).toBe('true');
    expect(cells[0].getAttribute('aria-label')).toBe('Frame 1, Pier, picked');
    key(list, 'ArrowRight');
    expect(list.getAttribute('aria-activedescendant')).toBe(cells[1].id);
    key(list, 'x');
    expect(el.rejects).toEqual([1]);
    expect(cells[1].hasAttribute('data-reject')).toBe(true);
    key(list, 'Enter');
    expect(opened.length).toBe(1);
    expect(opened[0].index).toBe(1);
    expect(opened[0].src).toContain('2.jpg');
    // a second pick of the same frame takes it back
    key(list, 'x');
    expect(el.rejects).toEqual([]);
    el.mark(2, 'pick');
    expect(el.picks).toEqual([0, 2]);
    el.clear();
    expect(changes.at(-1)).toEqual({ picks: [], rejects: [] });
    el.remove();
    expect(el.querySelectorAll('img').length).toBe(4);
    expect(el.querySelector('.usa-sheet')).toBeNull();
  });

  it('storyboard plays, pauses, seeks by shot and frame and speaks its timecode', () => {
    const shots = JSON.stringify([{ title: 'Harbour', duration: 2, src: 'a.png', move: 'in' }, { title: 'Pier', duration: 3, src: 'javascript:x' }]);
    const el = mount<any>(`<mo-storyboard fps="24" label="Boards" shots='${shots}'></mo-storyboard>`);
    const shot = events(el, 'shot');
    const played = events(el, 'play');
    const paused = events(el, 'pause');
    const root = el.querySelector('.usa-story') as HTMLElement;
    expect(root.getAttribute('aria-label')).toBe('Boards');
    expect(el.duration).toBe(5);
    const scrub = el.querySelector('.usa-story-scrub') as HTMLElement;
    expect(scrub.getAttribute('role')).toBe('slider');
    expect(scrub.getAttribute('aria-label')).toBe('Timeline');
    expect(scrub.getAttribute('aria-valuemax')).toBe('5');
    expect(el.querySelector('.usa-story-total')!.textContent).toBe('00:00:05:00');
    const panels = [...el.querySelectorAll('.usa-story-panel')] as HTMLButtonElement[];
    expect(panels.length).toBe(2);
    expect(panels[0].getAttribute('aria-current')).toBe('step');
    el.seek(2.5);
    expect(shot.at(-1)).toEqual({ index: 1, title: 'Pier', start: 2 });
    expect(el.querySelector('.usa-story-tc')!.textContent).toBe('00:00:02:12');
    expect(scrub.getAttribute('aria-valuenow')).toBe('2.5');
    expect(scrub.getAttribute('aria-valuetext')).toBe('00:00:02:12, Shot 2 of 2: Pier');
    expect(panels[1].getAttribute('aria-current')).toBe('step');
    // an unsafe picture is dropped
    expect([...el.querySelectorAll('.usa-story-layer')].some((l) => (l as HTMLElement).style.backgroundImage.includes('javascript'))).toBe(false);
    key(scrub, 'Home');
    expect(el.currentTime).toBe(0);
    key(scrub, 'PageDown');
    expect(el.currentTime).toBe(2);
    key(scrub, 'ArrowRight', { shiftKey: true });
    expect(el.currentTime).toBeCloseTo(2 + 1 / 24, 3);
    key(scrub, 'End');
    expect(el.currentTime).toBe(5);
    panels[0].click();
    expect(el.currentTime).toBe(0);
    const playBtn = el.querySelector('.usa-story-play') as HTMLButtonElement;
    expect(playBtn.getAttribute('aria-label')).toBe('Play');
    playBtn.click();
    expect(el.playing).toBe(true);
    expect(played).toEqual([{ time: 0 }]);
    expect(playBtn.getAttribute('aria-label')).toBe('Pause');
    el.pause();
    expect(paused.length).toBe(1);
    expect(root.hasAttribute('data-playing')).toBe(false);
    const empty = mount<any>('<mo-storyboard shots="[]"></mo-storyboard>');
    expect((empty.querySelector('.usa-story-play') as HTMLButtonElement).disabled).toBe(true);
    expect(empty.querySelector('.usa-story-title')!.textContent).toBe('No shots yet');
    el.remove();
    expect(el.playing).toBe(false);
  });

  it('field effects fall back honestly without WebGL2 and clean up after themselves', () => {
    registerFieldPack();
    const el = document.createElement('div');
    el.textContent = 'Pool';
    document.body.append(el);
    const off = bindEffect(el, 'caustics', { trigger: 'load' });
    expect(el.getAttribute('data-usa-fx-fallback')).toBe('css');
    expect(el.querySelector('[data-usa-fx-layer="caustics-css"]')).toBeTruthy();
    expect(el.textContent).toBe('Pool');
    off();
    expect(el.hasAttribute('data-usa-fx-fallback')).toBe(false);
    expect(el.querySelector('[data-usa-fx-layer]')).toBeNull();
    const btn = document.createElement('button');
    btn.textContent = 'Open';
    document.body.append(btn);
    const offHover = bindEffect(btn, 'directional-hover', { trigger: 'load' });
    const fill = btn.querySelector('[data-usa-fx-layer="directional"]') as HTMLElement;
    expect(fill.getAttribute('aria-hidden')).toBe('true');
    expect(fill.style.clipPath).toBe('inset(100% 0 0 0)');
    offHover();
    expect(btn.querySelector('[data-usa-fx-layer]')).toBeNull();
    expect(btn.textContent).toBe('Open');
  });
});

describe('17.28 scroll presets', () => {
  beforeEach(() => installComponentMocks());

  const section = (n = 3) => {
    const el = document.createElement('section');
    for (let i = 0; i < n; i++) el.append(document.createElement('p'));
    document.body.append(el);
    return el;
  };
  const at = (el: Element, top: number, height = 200) => vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(rect(0, top, 300, height));
  const vh = () => window.innerHeight || document.documentElement.clientHeight || 1;

  it('does nothing without an element, a known preset or animation support', () => {
    for (const h of [scrollPreset(null, 'rise-stagger'), scrollPreset(section(), 'no-such-preset')]) {
      expect(h.engine).toBe('static');
      expect(() => (h.refresh(), h.destroy())).not.toThrow();
    }
    expect(anims.length).toBe(0);
  });

  it('runs on the js engine without view timelines: paused animations whose time follows the scroll, in both directions', () => {
    const flush = manualFrames();
    const el = section(3);
    const box = at(el, vh(), 200);
    const seen: number[] = [];
    const h = scrollPreset(el, 'rise-stagger', { range: ['cover 0%', 'cover 100%'], stagger: 0.1, onProgress: (p) => seen.push(p) });
    expect(h.engine).toBe('js');
    expect(anims.length).toBe(3);
    expect(anims.every((a) => a.playState === 'paused')).toBe(true);
    expect(anims.map((a) => a.el)).toEqual([...el.children]);
    // staggered: the second child starts later in the range
    expect(anims[1].keyframes[1].offset).toBeGreaterThan(0);
    expect(h.progress).toBe(0);
    box.mockReturnValue(rect(0, vh() - 0.5 * (vh() + 200), 300, 200));
    window.dispatchEvent(new Event('scroll'));
    flush();
    expect(h.progress).toBeCloseTo(0.5, 6);
    expect(anims[0].currentTime).toBeCloseTo(500, 3);
    // scrolling back runs it backwards
    box.mockReturnValue(rect(0, vh(), 300, 200));
    window.dispatchEvent(new Event('resize'));
    flush();
    expect(h.progress).toBe(0);
    expect(seen.length).toBe(3);
    h.destroy();
    expect(anims.every((a) => a.cancelled)).toBe(true);
    window.dispatchEvent(new Event('scroll'));
    flush();
    expect(seen.length).toBe(3);
  });

  it('never blocks the scroll: its listeners are passive', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const h = scrollPreset(section(1), 'blur-focus');
    const scroll = add.mock.calls.find(([t]) => t === 'scroll')!;
    expect(scroll[2]).toMatchObject({ passive: true, capture: true });
    expect(add.mock.calls.find(([t]) => t === 'resize')![2]).toMatchObject({ passive: true });
    h.destroy();
  });

  it('once keeps the furthest point, map functions and spring pick the js engine', () => {
    const flush = manualFrames();
    (globalThis as any).ViewTimeline = class {};
    const el = section(1);
    const box = at(el, vh() - 0.5 * (vh() + 200));
    const h = scrollPreset(el, 'blur-focus', { range: ['cover 0%', 'cover 100%'], once: true });
    expect(h.engine).toBe('js');
    expect(h.progress).toBeCloseTo(0.5, 6);
    box.mockReturnValue(rect(0, vh(), 300, 200));
    window.dispatchEvent(new Event('scroll'));
    flush();
    expect(h.progress).toBeCloseTo(0.5, 6);
    h.destroy();
    const m = scrollPreset(el, 'blur-focus', { range: ['cover 0%', 'cover 100%'], map: (p) => p * p });
    expect(m.engine).toBe('js');
    box.mockReturnValue(rect(0, vh() - 0.5 * (vh() + 200), 300, 200));
    m.refresh();
    flush();
    expect(anims.at(-1)!.currentTime).toBeCloseTo(250, 3);
    m.destroy();
    vi.unstubAllGlobals();
    const s = scrollPreset(section(1), 'tilt-in', { spring: { stiffness: 200 } });
    expect(s.engine).toBe('js');
    s.destroy();
  });

  it('uses native view timelines when the browser has them, with the chosen range', () => {
    const made: any[] = [];
    (globalThis as any).ViewTimeline = class {
      constructor(public o: any) {
        made.push(o);
      }
    };
    const el = section(2);
    const h = scrollPreset(el, 'rise-stagger', { range: ['entry 10%', 'contain 30%'] });
    expect(h.engine).toBe('native');
    expect(h.progress).toBe(-1);
    // one timeline for the section, shared by its children
    expect(made).toEqual([{ subject: el, axis: 'block' }]);
    expect(anims.length).toBe(2);
    expect(anims[0].timing).toMatchObject({ fill: 'both', rangeStart: 'entry 10%', rangeEnd: 'contain 30%' });
    h.destroy();
    expect(anims.every((a) => a.cancelled)).toBe(true);
    // asked for js, it uses js
    expect(scrollPreset(el, 'rise-stagger', { engine: 'js' }).engine).toBe('js');
  });

  it('cleans up preset setup and respects intensity, direction and media overrides', () => {
    const wrap = document.createElement('div');
    const el = document.createElement('figure');
    wrap.append(el);
    document.body.append(wrap);
    const h = scrollPreset(el, 'tilt-in', { intensity: 0 });
    expect(wrap.style.perspective).toBe('1400px');
    expect(String(anims[0].keyframes[0].transform)).toContain('rotateX(0.00deg)');
    h.destroy();
    expect(wrap.style.perspective).toBe('');
    const w = scrollPreset(el, 'mask-wipe', { direction: 'up' });
    expect(anims.at(-1)!.keyframes[0].clipPath).toBe('inset(100% 0 0 0)');
    w.destroy();
    // the mock matches (hover: hover): its override wins
    const r = scrollPreset(el, 'mask-wipe', { direction: 'up', media: { '(hover: hover)': { direction: 'left' } } });
    expect(anims.at(-1)!.keyframes[0].clipPath).toBe('inset(0 0 0 100%)');
    r.destroy();
  });

  it('with reduced motion fades by default, can show the end state, or keep full motion', () => {
    installComponentMocks({ reducedMotion: true });
    const el = section(2);
    const fade = scrollPreset(el, 'rise-stagger');
    expect(anims.length).toBe(2);
    expect(anims[0].keyframes.every((k) => k.transform === undefined)).toBe(true);
    expect(anims[0].keyframes[0].opacity).toBe(0);
    expect(anims[0].keyframes.at(-1)!.opacity).toBe(1);
    fade.destroy();
    // a preset that only moves (no fade) shows its end state
    const wipe = scrollPreset(el, 'mask-wipe');
    expect(wipe.engine).toBe('static');
    expect(wipe.progress).toBe(1);
    expect(scrollPreset(el, 'rise-stagger', { reduced: 'static' }).engine).toBe('static');
    const n = anims.length;
    scrollPreset(el, 'rise-stagger', { reduced: 'full' });
    expect(anims.length).toBe(n + 2);
    expect(String(anims.at(-1)!.keyframes[0].transform)).toContain('translateY');
  });

  it('reads data attributes, applies once per element, and takes custom presets', () => {
    const el = section(2);
    el.setAttribute('data-mo-scroll', 'blur-focus');
    el.setAttribute('data-mo-scroll-range', 'cover 0%, cover 100%');
    el.setAttribute('data-mo-scroll-stagger', '0.2');
    el.setAttribute('data-mo-scroll-intensity', 'loud');
    el.setAttribute('data-mo-scroll-direction', 'down');
    el.setAttribute('data-mo-scroll-once', '');
    expect(optionsFromAttributes(el)).toEqual({ range: ['cover 0%', 'cover 100%'], direction: 'down', stagger: 0.2, once: true });
    const stop = applyScrollPresets();
    expect(anims.length).toBe(1);
    applyScrollPresets();
    expect(anims.length).toBe(1);
    stop();
    expect(anims[0].cancelled).toBe(true);
    registerScrollPreset({ name: 'nudge', description: 'A small test nudge.', range: ['cover 0%', 'cover 100%'], targets: (t) => [{ el: t, keyframes: [{ translate: '0 10px' }, { translate: 'none' }] }] });
    registerScrollPreset({ name: 'broken' } as any);
    expect(SCROLL_PRESETS.broken).toBeUndefined();
    const h = scrollPreset(el, 'nudge');
    expect(h.engine).toBe('js');
    expect(anims.at(-1)!.keyframes[0].translate).toBe('0 10px');
    h.destroy();
    delete SCROLL_PRESETS.nudge;
  });
});

describe('17.28 scroll preset bindings', () => {
  beforeEach(() => installComponentMocks());

  const host = () => {
    const el = document.createElement('section');
    el.append(document.createElement('p'), document.createElement('p'));
    document.body.append(el);
    return el;
  };

  it('normalises bindings and keys them by value', () => {
    expect(toBinding('tilt-in', { stagger: 1 })).toEqual({ stagger: 1, preset: 'tilt-in' });
    expect([toBinding(null), toBinding(false), toBinding({ preset: 'tilt-in', enabled: false }), toBinding({ preset: '' })]).toEqual([null, null, null, null]);
    expect(toBinding({ preset: 'fan-out', intensity: 0.5 })).toEqual({ preset: 'fan-out', intensity: 0.5 });
    expect(bindingKey({ preset: 'a', stagger: 1 })).toBe(bindingKey({ preset: 'a', stagger: 1 }));
    expect(bindingKey({ preset: 'a', stagger: 1 })).not.toBe(bindingKey({ preset: 'a', stagger: 2 }));
    expect(bindingKey({ preset: 'a', map: (p: number) => p })).toContain('ƒ');
    expect(bindingKey(null)).toBe('');
  });

  it('attach restarts only when the binding changes, and turns off cleanly', () => {
    const el = host();
    const a = attachScrollPreset(el, 'rise-stagger', { stagger: 0.1 });
    const first = a.handle;
    expect(first!.engine).toBe('js');
    expect(anims.length).toBe(2);
    a.update('rise-stagger', { stagger: 0.1 });
    expect(a.handle).toBe(first);
    expect(anims.length).toBe(2);
    a.update({ preset: 'rise-stagger', stagger: 0.3 });
    expect(a.handle).not.toBe(first);
    expect(anims.slice(0, 2).every((x) => x.cancelled)).toBe(true);
    a.update(null);
    expect(a.handle).toBeNull();
    expect(anims.every((x) => x.cancelled)).toBe(true);
    a.update('blur-focus');
    a.destroy();
    expect(a.handle).toBeNull();
    expect(attachScrollPreset(null, 'blur-focus').handle).toBeNull();
  });

  it('React hook, Vue directive and composable, Svelte action, Solid directive and Lit controller', () => {
    // a tiny hook runtime: refs persist, effects run after "mount" and clean up on "unmount"
    const refs: any[] = [];
    const cleanups: Array<() => void> = [];
    let i = 0;
    const React = {
      useRef: <T>(v: T) => (refs[i] ??= { current: v }, refs[i++]),
      useEffect: (fn: () => void | (() => void)) => {
        const c = fn();
        if (c) cleanups.push(c);
      },
    };
    const useScrollPreset = createScrollPresetHook(React);
    const el = host();
    const out = useScrollPreset({ current: el }, 'fan-out');
    expect(out.current!.engine).toBe('js');
    cleanups.forEach((c) => c());
    expect(out.current).toBeNull();
    expect(anims.every((a) => a.cancelled)).toBe(true);

    const before = anims.length;
    vScrollPreset.mounted(el, { value: { preset: 'spin-in' } });
    const n = anims.length;
    expect(n).toBeGreaterThan(before);
    vScrollPreset.updated(el, { value: { preset: 'spin-in' } });
    expect(anims.length).toBe(n);
    vScrollPreset.beforeUnmount(el);
    expect(anims.every((a) => a.cancelled)).toBe(true);
    expect(vScrollPreset.getSSRProps()).toEqual({});

    const hooks: Record<string, Array<() => void>> = { mounted: [], unmount: [] };
    const vue = useScrollPresetVue({ onMounted: (f) => hooks.mounted.push(f), onBeforeUnmount: (f) => hooks.unmount.push(f) }, { value: el }, 'drift-rows');
    expect(vue.handle).toBeNull(); // nothing before mount (server rendering)
    hooks.mounted.forEach((f) => f());
    expect(vue.handle!.engine).toBe('js');
    hooks.unmount.forEach((f) => f());
    expect(vue.handle).toBeNull();

    const action = scrollPresetAction(el, 'blur-focus');
    action.update({ preset: 'blur-focus', intensity: 0.5 });
    action.destroy();
    expect(anims.every((a) => a.cancelled)).toBe(true);

    const solidClean: Array<() => void> = [];
    const effects: Array<() => void> = [];
    let preset = 'fan-out';
    const d = scrollPresetDirective(el, () => preset, { onCleanup: (f) => solidClean.push(f), createEffect: (f) => (effects.push(f), f()) });
    const firstSolid = d.handle;
    preset = 'spin-in';
    effects.forEach((f) => f());
    expect(d.handle).not.toBe(firstSolid);
    solidClean.forEach((f) => f());
    expect(d.handle).toBeNull();

    let controller: any = null;
    let target: Element | null = el;
    const c = new ScrollPresetController({ addController: (x) => (controller = x) }, () => target, 'counter-scale');
    expect(controller).toBe(c);
    expect(c.handle).toBeNull();
    c.hostConnected();
    const h1 = c.handle;
    expect(h1).not.toBeNull();
    c.hostUpdated();
    expect(c.handle).toBe(h1);
    target = host();
    c.hostUpdated();
    expect(c.handle).not.toBe(h1);
    c.hostDisconnected();
    expect(c.handle).toBeNull();
    expect(anims.every((a) => a.cancelled)).toBe(true);
  });
});
