// 17.33.0 — 18.0 "Life & breath" preparation. Everything is opt-in; the defaults do not change in 17.x:
// - motionary/runtime/breath: one shared page breath (pure maths + a controller on the shared ticker);
// - the 17 / 18 motion token scales by name, motion eras (`<html data-mo-era>`, setMotionEra());
// - staggerChildren({ variance, seed }) with a deterministic organic delay;
// - `doctor --v18` / `migrate --to 18` and DEPRECATIONS_V18, one doc anchor per id.
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  BREATH_DEFAULTS, breathCurve, breathPhase, restLevel, alignDelay, organicJitter, breathScale, createBreath, getBreath, breath,
} from '../src/runtime/breath';
import { registry, RUNTIME_VERSION, RUNTIME_TIERS } from '../src/runtime/registry';
import { organicDelay } from '../src/components/core/organic';
import { parseMotionEra, motionEra, MOTION_ERA_ATTR, DEFAULT_MOTION_ERA } from '../src/components/core/era';
import {
  MOTION_TOKENS, MOTION_TOKENS_17, MOTION_TOKENS_18, motionEraTokens, setMotionEra, motionToken, getMotionTokens,
} from '../src/components/tokens/index';
import { MOTION_TOKENS_2, MOTION_TOKENS_2_17, MOTION_TOKENS_2_18, motionTokenSetForEra, validateMotionTokens, resolveSemantic } from '../src/components/tokens/set';

const ROOT = join(__dirname, '..');
const CLI: any = await import(join(ROOT, 'bin/motionary.mjs'));
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const read = (f: string) => readFileSync(join(ROOT, f), 'utf8');
const tmp = () => mkdtempSync(join(tmpdir(), 'mo-v18-'));

function fakeTicker() {
  const fns = new Set<(t: number, d: number) => void>();
  return {
    fns,
    add(fn: any) { fns.add(fn); return () => fns.delete(fn); },
    remove(fn: any) { fns.delete(fn); },
    tick() { for (const f of Array.from(fns)) f(0, 16); },
  } as any;
}

describe('17.33 breath maths (pure)', () => {
  it('the curve: 0 at the start, full at the end of the inhale, back to 0 at the end; inhale is a sine', () => {
    expect(breathCurve(0)).toBeCloseTo(0, 6);
    expect(breathCurve(BREATH_DEFAULTS.inhale)).toBeCloseTo(1, 6);
    expect(breathCurve(0.2)).toBeCloseTo(0.5, 6); // half way through a 40 % inhale
    expect(breathCurve(0.999999)).toBeCloseTo(0, 3);
    expect(breathCurve(1)).toBeCloseTo(breathCurve(0), 6); // wraps
    for (let p = 0; p < 1; p += 0.01) {
      const v = breathCurve(p);
      expect(v).toBeGreaterThanOrEqual(-1e-9);
      expect(v).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
  it('the exhale lets go faster than it settles (long tail)', () => {
    const i = BREATH_DEFAULTS.inhale, ex = 1 - i;
    const firstQuarterDrop = breathCurve(i) - breathCurve(i + ex * 0.25);
    const lastQuarterDrop = breathCurve(i + ex * 0.75) - breathCurve(i + ex * 0.999);
    expect(firstQuarterDrop).toBeGreaterThan(lastQuarterDrop);
  });
  it('phase, rest level, align delay, scale', () => {
    expect(BREATH_DEFAULTS.period).toBe(5500);
    expect(breathPhase(0)).toBe(0);
    expect(breathPhase(2750)).toBeCloseTo(0.5, 9);
    expect(breathPhase(5500 + 1375)).toBeCloseTo(0.25, 9);
    expect(breathPhase(-1375)).toBeCloseTo(0.75, 9);
    expect(restLevel(0)).toEqual({ state: 'wake', depth: 1 });
    expect(restLevel(45000)).toEqual({ state: 'rest', depth: 0.5 });
    expect(restLevel(180000)).toEqual({ state: 'sleep', depth: 0 });
    expect(restLevel(10 * 60000, { rest: false })).toEqual({ state: 'wake', depth: 1 });
    expect(alignDelay(0)).toBe(0);
    expect(alignDelay(1000)).toBe(-1000);
    expect(alignDelay(6000)).toBe(-500);
    expect(alignDelay(6000, 5500, 2)).toBe(-6000);
    for (const t of [123, 9999, 54321]) { const d = alignDelay(t); expect(d).toBeLessThanOrEqual(0); expect(d).toBeGreaterThan(-5500); expect(breathPhase(t + d)).toBeCloseTo(0, 9); }
    expect(breathScale(0.5)).toBe(1);
    expect(breathScale(1)).toBeCloseTo(1.006, 9);
    expect(breathScale(0, 1, 0.015)).toBeCloseTo(0.985, 9);
    expect(breathScale(1, 0)).toBe(1);
  });
  it('organic jitter is deterministic, bounded and varied', () => {
    expect(organicJitter(3, 0.12)).toBe(organicJitter(3, 0.12));
    expect(organicJitter(3, 0.12, 2)).not.toBe(organicJitter(3, 0.12, 1));
    expect(organicJitter(5, 0)).toBe(0);
    const xs = Array.from({ length: 200 }, (_, i) => organicJitter(i, 0.12));
    for (const x of xs) expect(Math.abs(x)).toBeLessThanOrEqual(0.12);
    expect(new Set(xs.map((x) => x.toFixed(4))).size).toBeGreaterThan(150);
    expect(Math.max(...xs)).toBeGreaterThan(0.08);
    expect(Math.min(...xs)).toBeLessThan(-0.08);
  });
});

describe('17.33 organicDelay (staggerChildren variance)', () => {
  it('variance 0 is the exact 17 stagger', () => {
    for (let i = 0; i < 10; i++) expect(organicDelay(i, 80, 100, 0)).toBe(100 + i * 80);
  });
  it('varies gaps within ±variance, keeps the order, deterministic', () => {
    const ds = Array.from({ length: 30 }, (_, i) => organicDelay(i, 80, 0, 0.12, 7));
    expect(ds[0]).toBe(0);
    for (let i = 1; i < ds.length; i++) {
      const gap = ds[i] - ds[i - 1];
      expect(gap).toBeGreaterThanOrEqual(80 * 0.88 - 0.02);
      expect(gap).toBeLessThanOrEqual(80 * 1.12 + 0.02);
    }
    expect(ds).toEqual(Array.from({ length: 30 }, (_, i) => organicDelay(i, 80, 0, 0.12, 7)));
    expect(ds.some((d, i) => Math.abs(d - i * 80) > 1)).toBe(true);
    expect(organicDelay(3, 80, 0, 5)).toBe(organicDelay(3, 80, 0, 0.5)); // clamped to 0.5
  });
  it('staggerChildren documents and reads variance / seed and the era', () => {
    const src = read('src/stagger.ts');
    expect(src).toMatch(/variance\?: number/);
    expect(src).toMatch(/motionEra\(\) === '18' \? 0\.12 : 0/);
    expect(src).toMatch(/Default 0\.12 since 18\.0/);
    expect(src).toMatch(/organicDelay\(i, stagger, delay, v, seed\)/);
  });
});

describe('17.33 breath controller', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-mo-breath');
    delete (registry().slots as any).breath;
  });
  it('runs on the ticker only while subscribed, gives samples, mirrors the state', () => {
    let t = 0;
    const tk = fakeTicker();
    const b = createBreath({ ticker: tk, now: () => t, reduced: false });
    expect(document.documentElement.getAttribute('data-mo-breath')).toBe('wake');
    expect(tk.fns.size).toBe(0);
    const seen: any[] = [];
    const off = b.subscribe((s) => seen.push(s));
    expect(tk.fns.size).toBe(1);
    t = 2200; tk.tick();
    expect(seen[0].phase).toBeCloseTo(0.4, 9);
    expect(seen[0].value).toBeCloseTo(1, 6);
    expect(seen[0].depth).toBe(1);
    expect(seen[0].state).toBe('wake');
    off();
    expect(tk.fns.size).toBe(0);
    expect(b.period).toBe(5500);
    expect(b.sync).toBe(true);
    b.destroy();
    expect(document.documentElement.hasAttribute('data-mo-breath')).toBe(false);
  });
  it('rests after 45 s and sleeps after 3 min without input; input wakes it', () => {
    let t = 0;
    const tk = fakeTicker();
    const b = createBreath({ ticker: tk, now: () => t, reduced: false });
    b.subscribe(() => undefined);
    t = 46000; tk.tick();
    expect(b.state).toBe('rest');
    expect(document.documentElement.getAttribute('data-mo-breath')).toBe('rest');
    for (let i = 0; i < 400; i++) { t += 50; tk.tick(); }
    expect(b.depth).toBeCloseTo(0.5, 2);
    t = 181000; tk.tick();
    expect(b.state).toBe('sleep');
    window.dispatchEvent(new Event('pointerdown'));
    t += 16; tk.tick();
    expect(b.state).toBe('wake');
    for (let i = 0; i < 400; i++) { t += 16; tk.tick(); }
    expect(b.depth).toBeCloseTo(1, 2);
    b.configure({ rest: false });
    t += 10 * 60000; tk.tick();
    expect(b.state).toBe('wake');
    b.destroy();
  });
  it('reduced motion is still; align writes the period and a negative delay once; one element breathes', () => {
    let t = 1000;
    const tk = fakeTicker();
    const still = createBreath({ ticker: tk, now: () => t, reduced: true, mirror: false });
    expect(still.state).toBe('still');
    expect(still.depth).toBe(0);
    still.destroy();
    const b = createBreath({ ticker: tk, now: () => t, reduced: false });
    const el = document.createElement('div');
    b.align(el);
    expect(el.style.getPropertyValue('--mo-breath-period')).toBe('5500ms');
    expect(el.style.getPropertyValue('--mo-breath-delay')).toBe('-1000ms');
    b.align(el, 0.5);
    expect(el.style.getPropertyValue('--mo-breath-period')).toBe('2750ms');
    const other = document.createElement('div');
    document.body.append(el, other);
    b.focus(el);
    expect(b.breathes(el)).toBe(true);
    expect(b.breathes(other)).toBe(false);
    b.configure({ period: 100, sync: false });
    expect(b.period).toBe(2000); // clamped
    expect(b.sync).toBe(false);
    el.remove(); other.remove();
    b.destroy();
  });
  it('getBreath is one per page; the module object is basic tier and registered by the CDN entry', () => {
    const tk = fakeTicker();
    const a = getBreath({ ticker: tk, reduced: false });
    expect(getBreath()).toBe(a);
    a.destroy();
    expect(breath).toMatchObject({ id: 'breath', version: RUNTIME_VERSION, tier: 'basic', requires: ['core'] });
    expect(RUNTIME_TIERS.breath).toBe('basic');
    expect(read('src/runtime/iife/breath.ts')).toMatch(/register\(breath\)/);
    expect(pkg.exports['./runtime/breath']).toBeTruthy();
    expect(existsSync(join(ROOT, 'docs/runtime/breath.md'))).toBe(true);
  });
});

describe('17.33 motion eras and the 18 tokens', () => {
  afterEach(() => {
    document.documentElement.removeAttribute(MOTION_ERA_ATTR);
  });
  it('18.0: the 18 scale is the default; 18 keeps every 17 name and adds breath / inhale / exhale / alive', () => {
    expect(MOTION_TOKENS).toEqual(MOTION_TOKENS_18);
    expect(MOTION_TOKENS).not.toBe(MOTION_TOKENS_18);
    expect(MOTION_TOKENS_17.duration).toEqual({ instant: 0, fast: 150, normal: 300, slow: 600, slower: 900, slowest: 1400 });
    expect(MOTION_TOKENS_17.easing.standard).toBe('cubic-bezier(0.2, 0, 0, 1)');
    expect(MOTION_TOKENS_18.duration).toMatchObject({ fast: 180, normal: 360, slow: 720, slower: 1100, slowest: 2200, breath: 5500 });
    expect(MOTION_TOKENS_18.easing.standard).toBe(MOTION_TOKENS_18.easing.exhale);
    expect(MOTION_TOKENS_18.spring.alive).toEqual({ stiffness: 140, damping: 18, mass: 1 });
    for (const g of ['duration', 'easing', 'spring'] as const) for (const k of Object.keys(MOTION_TOKENS_17[g])) expect(MOTION_TOKENS_18[g], `${g}.${k}`).toHaveProperty(k);
    expect(MOTION_TOKENS_2).toEqual(MOTION_TOKENS_2_18);
    expect(MOTION_TOKENS_2.semantic.emphasis.default.spring).toBe('{spring.alive}');
    expect(MOTION_TOKENS_2_17.semantic.emphasis.default.spring).toBe('{spring.bouncy}');
    expect(MOTION_TOKENS_2_17.duration).toEqual(MOTION_TOKENS_17.duration);
    expect(validateMotionTokens(MOTION_TOKENS_2_18)).toEqual([]);
    expect(validateMotionTokens(MOTION_TOKENS_2_17)).toEqual([]);
    expect(resolveSemantic(motionTokenSetForEra('18'), 'enter').easing).toBe('cubic-bezier(0.3, 0.2, 0.1, 1)');
    expect(resolveSemantic(motionTokenSetForEra('17'), 'enter').easing).toBe(MOTION_TOKENS_17.easing.decelerate);
    expect(motionEraTokens('18')).not.toBe(MOTION_TOKENS_18);
  });
  it('parse / read the era; default 18 since 18.0', () => {
    expect(DEFAULT_MOTION_ERA).toBe('18');
    expect(parseMotionEra('18')).toBe('18');
    expect(parseMotionEra(' 17 ')).toBe('17');
    expect(parseMotionEra('19')).toBe('18');
    expect(parseMotionEra(undefined)).toBe('18');
    expect(motionEra()).toBe('18');
    document.documentElement.setAttribute(MOTION_ERA_ATTR, '17');
    expect(motionEra()).toBe('17');
  });
  it('a page pinned to data-mo-era="17" reads the 17 scale without applying anything', () => {
    expect(motionToken('duration', 'normal')).toBe(360);
    document.documentElement.setAttribute(MOTION_ERA_ATTR, '17');
    expect(motionToken('duration', 'normal')).toBe(300);
    expect(getMotionTokens()).toEqual(MOTION_TOKENS_17);
    document.documentElement.removeAttribute(MOTION_ERA_ATTR);
    expect(getMotionTokens()).toEqual(MOTION_TOKENS_18);
  });
  it('setMotionEra applies the tokens and the attribute; undo restores both', () => {
    const before = getMotionTokens();
    const undo = setMotionEra('17');
    expect(document.documentElement.getAttribute(MOTION_ERA_ATTR)).toBe('17');
    expect(motionToken('duration', 'normal')).toBe(300);
    expect(document.documentElement.style.getPropertyValue('--usa-duration-normal')).toBe('300ms');
    undo();
    expect(document.documentElement.hasAttribute(MOTION_ERA_ATTR)).toBe(false);
    expect(getMotionTokens()).toEqual(before);
    expect(motionToken('duration', 'normal')).toBe(360);
    const undo18 = setMotionEra('18');
    expect(document.documentElement.style.getPropertyValue('--usa-duration-breath')).toBe('5500ms');
    undo18();
  });
});

describe('17.33 doctor --v18 / migrate --to 18 + docs', () => {
  const project = () => {
    const d = tmp();
    mkdirSync(join(d, 'src'));
    writeFileSync(join(d, 'index.html'), '<!doctype html>\n<html lang="en">\n<body><mo-breath-orb></mo-breath-orb><usa-center-bars duration="900"></usa-center-bars></body>\n</html>\n');
    writeFileSync(join(d, 'pinned.html'), '<!doctype html>\n<html data-mo-era="17">\n<body></body>\n</html>\n');
    writeFileSync(join(d, 'src/app.ts'), [
      "import { staggerChildren } from 'motionary';",
      'staggerChildren(list, { stagger: 60 });',
      'staggerChildren(list, { stagger: 60, variance: 0 });',
      "el.animate(f, { duration: motionToken('duration', 'slow') });",
      'applyMotionTokens(MOTION_TOKENS_17);',
      '',
    ].join('\n'));
    writeFileSync(join(d, 'README.md'), 'staggerChildren(list) and MOTION_TOKENS in prose are not listed\n');
    return d;
  };
  it('DEPRECATIONS_V18: six ids, each with a fix and a doc anchor; nothing removed', () => {
    expect(CLI.DEPRECATIONS_V18.map((d: any) => d.id)).toEqual(['motion-tokens', 'idle-sync', 'rest-sleep', 'stagger-variance', 'press-feel', 'one-breathes']);
    const doc = read('docs/deprecations-v18.md');
    for (const d of CLI.DEPRECATIONS_V18) {
      expect(d.changesIn).toBe('18.0');
      expect(d.fix.length).toBeGreaterThan(10);
      expect(['doctor', 'manual']).toContain(d.found);
      expect(d.doc).toBe(`docs/deprecations-v18.md#${d.id}`);
      expect(doc).toContain(`<a id="${d.id}"></a>`);
    }
    expect(doc).toMatch(/Nothing is removed in\s+18\.0/);
    expect(existsSync(join(ROOT, 'docs/migrating-to-v18.md'))).toBe(true);
    expect(read('docs/life-and-breath.md')).toMatch(/生命与呼吸/);
    expect(read('docs/design-spec.md')).toMatch(/## Life & breath · 生命与呼吸/);
    expect(read('docs/ROADMAP.md')).toMatch(/v17\.33\.0/);
    expect(read('CHANGELOG.md')).toMatch(/## \[17\.33\.0\]/);
  });
  it('doctor --v18 lists token reads, loaders without duration and stagger without variance (code only)', () => {
    const d = project();
    const found = CLI.doctorV18([d]);
    expect(found.map((x: any) => [x.id, x.file.replace(d, ''), x.line])).toEqual([
      ['motion-tokens', '/src/app.ts', 4],
      ['idle-sync', '/index.html', 3],
      ['stagger-variance', '/src/app.ts', 2],
    ]);
  });
  it('migrate --to 18 pins the 17 feel in .html pages: dry run, --write with .bak, idempotent', () => {
    const d = project();
    const dry = CLI.migrateTo18([d]);
    expect(dry).toMatchObject({ format: 'motionary-migrate-report', to: '18', write: false });
    expect(dry.files.map((f: any) => f.file.replace(d, ''))).toEqual(['/index.html']);
    expect(dry.manual.length).toBe(3);
    expect(readFileSync(join(d, 'index.html'), 'utf8')).not.toMatch(/data-mo-era/);
    const w = CLI.migrateTo18([d], { write: true });
    const html = readFileSync(join(d, 'index.html'), 'utf8');
    expect(html).toMatch(/<html data-mo-era="17" lang="en">/);
    expect(readFileSync(w.files[0].backup, 'utf8')).not.toMatch(/data-mo-era/);
    expect(readFileSync(join(d, 'pinned.html'), 'utf8')).toBe('<!doctype html>\n<html data-mo-era="17">\n<body></body>\n</html>\n');
    expect(CLI.migrateTo18([d], { write: true }).files).toEqual([]);
  });
  it('main routes doctor --v18 and migrate --to 18; help lists them', async () => {
    const d = project();
    const log = console.log;
    const out: string[] = [];
    console.log = (...a: any[]) => out.push(a.join(' '));
    try {
      expect(await CLI.main(['doctor', '--v18', d])).toBe(1);
      expect(await CLI.main(['migrate', '--to', '18', d])).toBe(0);
      expect(await CLI.main(['help'])).toBe(0);
    } finally { console.log = log; }
    const text = out.join('\n');
    expect(text).toMatch(/stagger-variance/);
    expect(text).toMatch(/to pin to the 17 feel \(dry run/);
    expect(text).toMatch(/doctor --v18 \[paths…\]/);
    expect(text).toMatch(/migrate --to 18 \[paths…\]/);
  });
});
