import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { LIGHT_ENTRIES, WIRE_HELPERS } from '../showcase/catalog/light-entries.js';
import { lightEntries, wireNeeds, FULL_ONLY } from '../scripts/gen-light-entries.mjs';
import { GALLERY } from '../showcase/components-catalog.js';
import { WIRES } from '../showcase/catalog/index.js';
import { PREREQS } from '../showcase/catalog/prereqs.js';

const read = (f: string) => readFileSync(f, 'utf8');
const manifest = JSON.parse(read('dist/manifest.json'));
const exportsMap = JSON.parse(read('package.json')).exports;
const tagsOf = (html: string) => [...new Set([...String(html).matchAll(/<((?:mo|usa)-[a-z0-9-]+)/g)].map((m) => m[1].replace(/^(?:mo|usa)-/, '')))];

describe('library live cards: the light path', () => {
  it('every listed module is the one the manifest names for that component, and the package exports it', () => {
    const expected = lightEntries(manifest.components);
    for (const [name, path] of Object.entries(LIGHT_ENTRIES)) {
      expect(expected[name], name).toBe(path);
      expect(exportsMap[`./${path.replace(/\.js$/, '')}`], `${name} → ${path}`).toBeTruthy();
    }
  });

  it('thumb.js takes a component from LIGHT_ENTRIES or dist/widgets, plays <mo-fx> with only the effects the demo names, and loads inner components once more', () => {
    const thumb = read('showcase/thumb.js');
    expect(thumb).toContain("import { LIGHT_ENTRIES, WIRE_HELPERS } from './catalog/light-entries.js';");
    expect(thumb).toContain("LIGHT_ENTRIES[name] || `widgets/${name}.js`");
    expect(thumb).toMatch(/fx\.registerBuiltinEffects\(\);[\s\S]*if \(!fx\.hasEffect\(name\)\) \(await import\(`\$\{LOCAL\}effects\/\$\{name\}\.js`\)\)\.register\(\);/);
    expect(thumb).toMatch(/const inner = \[\.\.\.new Set\(undefinedTags\(\)[\s\S]*await defineEntries\(inner, item\)/);
  });

  it('most library cards can take it: their demo names only components with a module of their own', () => {
    let light = 0;
    const cards = (GALLERY as any[]).filter((it) => it.demo);
    for (const it of cards) {
      if (WIRES[it.id] && !WIRE_HELPERS[it.id]) continue;
      const names = tagsOf(it.demo).filter((n) => n !== 'fx');
      if (names.every((n) => existsSync(`dist/${LIGHT_ENTRIES[n] || `widgets/${n}.js`}`))) light++;
    }
    expect(light / cards.length).toBeGreaterThan(0.8);
  });

  it('a wired card lists exactly the helpers its wiring reads, each from a module the package exports', () => {
    const ids = Object.keys(WIRE_HELPERS);
    expect(ids.length).toBeGreaterThan(60);
    for (const id of ids) {
      expect(WIRES[id], id).toBeTypeOf('function');
      expect(FULL_ONLY, id).not.toContain(id);
      expect(Object.keys(WIRE_HELPERS[id]).sort(), id).toEqual(wireNeeds(WIRES[id]));
      for (const path of Object.values(WIRE_HELPERS[id]) as string[]) {
        expect(existsSync(`dist/${path}`), `${id} → ${path}`).toBe(true);
        expect(exportsMap[`./${path.replace(/\.js$/, '')}`], `${id} → ${path}`).toBeTruthy();
        expect(['index.js', 'components.js', 'components/lite.js', 'element.js'], `${id} → ${path}`).not.toContain(path);
      }
    }
  });

  it('wireNeeds reads member names, and gives up on a lib it cannot follow', () => {
    expect(wireNeeds((stage: any) => stage)).toEqual([]);
    expect(wireNeeds((stage: any, lib: any) => { lib.timeline(); lib.playEffect?.(stage); })).toEqual(['playEffect', 'timeline']);
    expect(wireNeeds((stage: any, lib: any) => Object.keys(lib))).toBeNull();
    expect(wireNeeds((stage: any, { timeline }: any) => timeline)).toBeNull();
  });

  it('thumb.js loads a wired card from WIRE_HELPERS and falls back to the whole library when its wiring fails', () => {
    const thumb = read('showcase/thumb.js');
    expect(thumb).toContain("import { LIGHT_ENTRIES, WIRE_HELPERS } from './catalog/light-entries.js';");
    expect(thumb).toMatch(/const helpers = wired \? WIRE_HELPERS\[item\.id\] : \{\};\s*if \(!helpers\) return null;/);
    expect(thumb).toMatch(/catch \(err\) \{\s*if \(light\) return reloadFull\(\);/);
    expect(thumb).toMatch(/if \(undefinedTags\(\)\.length\) return reloadFull\(\);/);
  });

  it('a card with runtime prerequisites loads just those: each runtime id it lists ships as dist/runtime/<id>.js', () => {
    const cards = (GALLERY as any[]).filter((it) => it.requires?.length);
    expect(cards.length).toBeGreaterThan(10);
    for (const it of cards) {
      for (const rid of it.requires) {
        const p: any = (PREREQS as any)[rid];
        expect(p, `${it.id} → ${rid}`).toBeTruthy();
        if (p.kind === 'runtime' && rid !== 'core') expect(existsSync(`dist/runtime/${rid}.js`), `${it.id} → ${rid}`).toBe(true);
      }
    }
    const thumb = read('showcase/thumb.js');
    expect(thumb).toMatch(/async function loadOwnRuntime\(item\) \{\s*const ids = item\.requires\.filter\(\(rid\) => rid !== 'core' && PREREQS\[rid\]\?\.kind === 'runtime'\);/);
    expect(thumb).toMatch(/if \(plugins\.some\(\(plugin\) => !plugin\)\) throw/);
  });

  it('the public API wins over widget and pack helpers that share its name (flip, deviceTilt, pageTransition…)', () => {
    const thumb = read('showcase/thumb.js');
    expect(thumb).toContain('const lib = Object.assign({}, ...mods.slice(1), mods[0]);');
    const gallery = read('showcase/gallery.js');
    expect(gallery.match(/\.\.\.core \};/g)?.length).toBe(2);
    expect(gallery).not.toMatch(/lib = \{ \.\.\.\(await import\((?:LOCAL|CDN) \+ 'components\.js'\)\)/);
    // the cards whose wiring reads one of those names get the documented one on the light path too
    expect((WIRE_HELPERS as any)['page-transition'].pageTransition).toBe('components/page.js');
    expect((WIRE_HELPERS as any)['device-tilt'].deviceTilt).toBe('components/depth.js');
  });
});

