import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Round 16: the collection pages (sewing room, darkroom, post office …) used to import the whole widget library
// (dist/components/widgets.js, about 660 files) to register the dozen parts each page shows, so a first visit
// showed empty cards for several seconds. They now import each part from its own entry (dist/widgets/<name>.js).

const src = readFileSync('src/components/widgets/index.ts', 'utf8');
const block = src.slice(src.indexOf('export const WIDGETS'), src.indexOf('\n};', src.indexOf('export const WIDGETS')));
const WIDGET_TAGS = new Set([...block.matchAll(/'(usa-[a-z0-9-]+)':\s*define[A-Za-z0-9]+/g)].map((m) => m[1].slice(4)));

const pages = readdirSync('showcase').filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(`showcase/${f}`, 'utf8')] as const);
const ownEntryPages = pages.filter(([, html]) => html.includes("from '../dist/widgets/"));

describe('collection pages load only their own parts', () => {
  it('no page imports the whole widget library just to call defineWidgets()', () => {
    const whole = pages.filter(([, html]) => /import \{ defineWidgets \} from '\.\.\/dist\/components\/widgets\.js'/.test(html)).map(([f]) => f);
    expect(whole).toEqual([]);
  });

  it('the sixteen collection pages use per-part entries', () => {
    for (const f of ['sewing-room.html', 'darkroom.html', 'post-office.html', 'field-kit.html', 'quiet-room.html', 'everyday-machines.html', 'workbench.html', 'celebrate.html', 'shape-studio.html', 'spatial-material.html', 'retro-gadgets.html', 'desk-toys.html', 'yuidot.html', 'guanmo-more.html', 'guanmo.html', 'inspired.html'])
      expect(ownEntryPages.map(([p]) => p), f).toContain(f);
  });

  it('every per-part import names a real entry, and every imported define is used', () => {
    for (const [f, html] of ownEntryPages) {
      for (const m of html.matchAll(/import \{ (define[A-Za-z0-9]+) \} from '\.\.\/dist\/widgets\/([a-z0-9-]+)\.js';/g)) {
        const [, fn, name] = m;
        expect(existsSync(`src/entries/widgets/${name}.ts`), `${f}: ${name}`).toBe(true);
        expect(readFileSync(`src/entries/widgets/${name}.ts`, 'utf8'), `${f}: ${fn}`).toContain(`export { ${fn} }`);
        expect(html.split(fn).length - 1, `${f}: ${fn} is imported but never used`).toBeGreaterThan(1);
      }
    }
  });

  it('every widget tag a page shows is registered by that page', () => {
    for (const [f, html] of ownEntryPages) {
      const body = html.slice(html.indexOf('<body'));
      const used = new Set([...body.matchAll(/<(?:mo|usa)-([a-z0-9-]+)[\s>]/g)].map((m) => m[1]).filter((t) => WIDGET_TAGS.has(t)));
      const imported = new Set([...html.matchAll(/from '\.\.\/dist\/widgets\/([a-z0-9-]+)\.js'/g)].map((m) => m[1]));
      for (const t of used) expect(imported.has(t), `${f} shows <mo-${t}> but does not register it`).toBe(true);
    }
  });
});
