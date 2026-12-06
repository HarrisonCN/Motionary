import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { GALLERY, findComponent } from '../showcase/components-catalog.js';
import {
  DESIGN_SPEC,
  libraryCategories,
  categoryCounts,
  compareSince,
  newestSince,
  filterLibrary,
  stageTone,
  rebuildPack,
  designNotes,
} from '../showcase/library-data.js';
import { installTimeWarp, SPEEDS, speedLabel } from '../showcase/time-warp.js';

const read = (f: string) => readFileSync(f, 'utf8');

describe('17.32 library data', () => {
  it('the sidebar covers every gallery item exactly once', () => {
    const cats = libraryCategories();
    expect(cats.length).toBeGreaterThan(5);
    expect(cats.reduce((n, c) => n + c.count, 0)).toBe(GALLERY.length);
    const counts = categoryCounts();
    for (const c of cats) expect(counts[c.id]).toBe(c.count);
    for (const c of cats) expect(c.zh && c.en, c.id).toBeTruthy();
  });

  it('versions compare numerically and the newest view lists the three latest versions, newest first', () => {
    expect(compareSince('17.9', '17.31')).toBeLessThan(0);
    expect(compareSince('17.31', '17.31')).toBe(0);
    expect(compareSince('18.0', '17.31')).toBeGreaterThan(0);
    const newest = newestSince();
    expect(newest.length).toBe(3);
    expect(compareSince(newest[0], newest[1])).toBeGreaterThan(0);
    const list = filterLibrary(GALLERY, { cat: 'new' });
    expect(list.length).toBeGreaterThan(0);
    for (const it of list as any[]) expect(newest).toContain(it.since);
    expect((list[0] as any).since).toBe(newest[0]);
  });

  it('filters by category and by search text (tag, mo-name, Chinese title)', () => {
    const ui = filterLibrary(GALLERY, { cat: 'ui' });
    expect(ui.length).toBeGreaterThan(0);
    expect(ui.every((i: any) => i.category === 'ui')).toBe(true);
    expect(filterLibrary(GALLERY, { q: 'mo-abacus' }).map((i: any) => i.id)).toContain('abacus');
    expect(filterLibrary(GALLERY, { q: '算盘' }).map((i: any) => i.id)).toContain('abacus');
    expect(filterLibrary(GALLERY, { q: 'zzzz-no-such-thing' })).toEqual([]);
    expect(filterLibrary(GALLERY).length).toBe(GALLERY.length);
  });

  it('every card sits on one of the two stages, deterministically, light-emitting things on black', () => {
    const tones = new Set(GALLERY.map((i: any) => stageTone(i)));
    expect([...tones].sort()).toEqual(['dark', 'light']);
    for (const i of GALLERY.slice(0, 50) as any[]) expect(stageTone(i)).toBe(stageTone(i));
    expect(stageTone({ id: 'x', category: 'webgl', tags: [] })).toBe('dark');
    expect(stageTone({ id: 'aurora-thing', category: 'ui', tags: [] })).toBe('dark');
  });
});

describe('17.32 AI rebuild pack', () => {
  const abacus: any = findComponent('abacus');
  const api = { attributes: ['rods', 'value'], events: ['usa:change'], methods: ['clear'], slots: [] };

  it('tells the AI to reuse the Motionary element, with install, register and markup, in both languages', () => {
    for (const lang of ['en', 'zh']) {
      const pack = rebuildPack(abacus, { lang, api });
      expect(pack).toContain('<mo-abacus>');
      expect(pack).toContain('npm i motionary');
      expect(pack).toContain('defineAbacus');
      expect(pack).toContain('<mo-abacus rods="5"');
      expect(pack).toContain('usa:change');
      expect(pack).toContain('#2456E8');
      expect(pack).toContain('validate_snippet');
    }
    expect(rebuildPack(abacus, { lang: 'en' })).toMatch(/do not re-implement it/);
    expect(rebuildPack(abacus, { lang: 'en' })).toMatch(/Do not add neon glows, purple-blue gradients, frosted blur/);
    expect(rebuildPack(abacus, { lang: 'zh' })).toContain('不要自己重新实现');
    expect(rebuildPack(abacus, { lang: 'en' })).not.toContain('## API'); // without the manifest
  });

  it('lists prerequisites for runtime-powered components and works for helpers', () => {
    const withReq: any = GALLERY.find((g: any) => g.requires?.length);
    expect(withReq).toBeTruthy();
    expect(rebuildPack(withReq, { lang: 'en' })).toMatch(/Prerequisite: .+ register it first/);
    const helper: any = GALLERY.find((g: any) => g.kind === 'helper');
    const pack = rebuildPack(helper, { lang: 'en' });
    expect(pack).toContain(helper.fn + '()');
    expect(pack).toContain('npm i motionary');
  });

  it('builds a pack and a note for every gallery item', () => {
    for (const item of GALLERY as any[]) {
      expect(rebuildPack(item, { lang: 'zh' }).length, item.id).toBeGreaterThan(400);
      const n = designNotes(item, { lang: 'en' });
      expect(n.summary, item.id).toBeTruthy();
      expect(n.moves.length, item.id).toBeGreaterThan(0);
      expect(n.facts.length, item.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('design notes describe motion from the tags and credit an inspiration once', () => {
    const n = designNotes(abacus, { lang: 'zh', api: { source: 'src/components/widgets/abacus.ts' } });
    expect(n.facts.map(([k]: string[]) => k)).toContain('源码');
    const inspired: any = GALLERY.find((g: any) => g.inspiration);
    const facts = designNotes(inspired, { lang: 'en' }).facts;
    const credit = facts.find(([k]: string[]) => k === 'Inspired by');
    expect(credit).toBeTruthy();
    expect(credit![1].split(', ').length).toBe(new Set(credit![1].split(', ')).size);
  });

  it('the spec has the same rules in both languages', () => {
    expect(DESIGN_SPEC.en.length).toBe(DESIGN_SPEC.zh.length);
    expect(DESIGN_SPEC.en.map(([, v]) => v).join(' ')).toMatch(/#050608[\s\S]*#7CC4FF[\s\S]*#2456E8/);
  });
});

describe('17.32 playback speed (time warp)', () => {
  function fakeWindow() {
    let t = 1000;
    const anims: any[] = [{ playbackRate: 1 }, { playbackRate: -1 }];
    const rafs: Array<(ts: number) => void> = [];
    const win: any = {
      performance: { now: () => t },
      requestAnimationFrame: (cb: (ts: number) => void) => (rafs.push(cb), rafs.length),
      document: { getAnimations: () => anims },
    };
    return { win, anims, rafs, advance: (ms: number) => (t += ms), flush: () => rafs.splice(0).forEach((cb) => cb(t)) };
  }

  it('runs performance.now() and rAF timestamps on a virtual clock that never jumps', () => {
    const f = fakeWindow();
    const warp = installTimeWarp(f.win)!;
    expect(warp.rate).toBe(1);
    const t0 = f.win.performance.now();
    f.advance(100);
    expect(f.win.performance.now() - t0).toBeCloseTo(100);
    warp.set(0.5);
    const t1 = f.win.performance.now();
    expect(t1).toBeCloseTo(t0 + 100);
    f.advance(100);
    expect(f.win.performance.now() - t1).toBeCloseTo(50);
    let seen = 0;
    f.win.requestAnimationFrame((ts: number) => (seen = ts));
    f.flush();
    expect(seen).toBeCloseTo(f.win.performance.now());
    expect(installTimeWarp(f.win)).toBe(warp); // once per window
  });

  it('scales Web Animations relative to their own rate and clamps the speed', () => {
    const f = fakeWindow();
    const warp = installTimeWarp(f.win)!;
    warp.set(2);
    expect(f.anims[0].playbackRate).toBe(2);
    expect(f.anims[1].playbackRate).toBe(-2);
    warp.set(0.25);
    expect(f.anims[0].playbackRate).toBe(0.25);
    expect(f.anims[1].playbackRate).toBe(-0.25);
    expect(warp.set(99)).toBe(4);
    expect(warp.set(0)).toBe(1);
    expect(installTimeWarp({})).toBeNull();
  });

  it('offers six speeds around 1×', () => {
    expect(SPEEDS).toContain(1);
    expect(SPEEDS.map(speedLabel)).toEqual(['0.25×', '0.5×', '0.75×', '1×', '1.5×', '2×']);
  });
});

describe('17.32 site', () => {
  const html = read('showcase/library.html');
  const js = read('showcase/library.js');
  const css = read('showcase/library.css');

  it('is a no-build page with the damped motion, a split workbench and a deep link', () => {
    expect(html).toContain('<script type="module" src="./library.js"></script>');
    expect(html).toContain('src="./damped.js"');
    expect(html).toMatch(/id="wb"[^>]*role="dialog"/);
    for (const id of ['tab-pack', 'tab-code', 'tab-notes', 'wb-speed', 'lib-grid', 'lib-cats']) expect(html).toContain(`id="${id}"`);
    expect(js).toContain('#c-([a-z0-9-]+)');
    expect(js).toMatch(/thumb\.html\?id=.*mode=card/);
    expect(js).toMatch(/thumb\.html\?id=.*mode=detail/);
    expect(js).toContain('installTimeWarp(f.contentWindow)');
    expect(js).toContain('IntersectionObserver');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('the site root opens the library and old #preset links still reach the store', () => {
    const pages = read('.github/workflows/pages.yml');
    expect(pages).toContain("location.replace(location.hash ? './showcase/' + location.hash : './showcase/library.html')");
    expect(read('showcase/index.html')).toContain('href="./library.html"');
    expect(read('showcase/components.html')).toContain('href="./library.html"');
  });

  it('the shared showcase styles follow the design spec: no purple, no glow shadows', () => {
    expect(existsSync('docs/design-spec.md')).toBe(true);
    const spec = read('docs/design-spec.md');
    for (const s of ['#050608', '#7CC4FF', '#2456E8', 'prefers-reduced-motion']) expect(spec).toContain(s);
    const files = ['showcase/styles.css', 'showcase/gallery.css', 'showcase/playground.css', 'showcase/library.css', ...readdirSync('showcase').filter((f) => f.endsWith('.html')).map((f) => `showcase/${f}`)];
    for (const f of files) {
      const s = read(f);
      expect(s, f).not.toMatch(/#7c5cff|%237c5cff|rgb\(124 92 255/i);
    }
    const styles = read('showcase/styles.css');
    expect(styles).toContain('--cobalt: #2456e8;');
    expect(styles).toContain('--ice: #7cc4ff;');
    expect(styles).toContain('--bg: #050608;');
  });
});
