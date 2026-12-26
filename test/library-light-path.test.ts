import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { LIGHT_ENTRIES } from '../showcase/catalog/light-entries.js';
import { lightEntries } from '../scripts/gen-light-entries.mjs';
import { GALLERY } from '../showcase/components-catalog.js';
import { WIRES } from '../showcase/catalog/index.js';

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
    expect(thumb).toContain("import { LIGHT_ENTRIES } from './catalog/light-entries.js';");
    expect(thumb).toContain("LIGHT_ENTRIES[name] || `widgets/${name}.js`");
    expect(thumb).toMatch(/fx\.registerBuiltinEffects\(\);[\s\S]*if \(!fx\.hasEffect\(name\)\) \(await import\(`\$\{LOCAL\}effects\/\$\{name\}\.js`\)\)\.register\(\);/);
    expect(thumb).toMatch(/const inner = \[\.\.\.new Set\(undefinedTags\(\)[\s\S]*await defineEntries\(inner, item\)/);
  });

  it('most library cards can take it: their demo names only components with a module of their own', () => {
    let light = 0;
    const cards = (GALLERY as any[]).filter((it) => it.demo);
    for (const it of cards) {
      if (WIRES[it.id] || it.requires?.length) continue;
      const names = tagsOf(it.demo).filter((n) => n !== 'fx');
      if (names.every((n) => existsSync(`dist/${LIGHT_ENTRIES[n] || `widgets/${n}.js`}`))) light++;
    }
    expect(light / cards.length).toBeGreaterThan(0.8);
  });
});
