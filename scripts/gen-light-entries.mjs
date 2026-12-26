// Writes showcase/catalog/light-entries.js from dist/manifest.json: for each component whose module is not
// `dist/widgets/<its name>.js`, the module under dist/ that defines it. The library's live cards (showcase/thumb.js)
// load only these modules for a demo instead of the whole library. Run from the repository root after a build: `npm run gen:light-entries`.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export function lightEntries(components) {
  const out = {};
  for (const c of components) {
    const name = c.tag.replace(/^usa-/, '');
    if (c.entry === `motionary/widgets/${name}`) continue; // the default path
    const from = c.entry || c.import?.path;
    if (!from?.startsWith('motionary/')) continue;
    out[name] = `${from.slice('motionary/'.length)}.js`;
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * The names a gallery card's wiring (`WIRES[id](stage, lib, T)`) reads from `lib`, or null when it uses `lib` in a
 * way this cannot follow (passes it on, spreads it, reads a computed key). A wiring that never names `lib` needs [].
 */
export function wireNeeds(fn) {
  const src = String(fn);
  const head = src.match(/^(?:async\s*)?(?:function\s*[\w$]*\s*)?\(([^)]*)\)/) || src.match(/^(?:async\s*)?([\w$]+)\s*=>/);
  if (!head) return null;
  const param = (head[1].split(',')[1] || '').trim();
  if (!param || /^_/.test(param)) return [];
  if (!/^[\w$]+$/.test(param)) return null; // destructured or defaulted: not followed
  const body = src.slice(head[0].length);
  const uses = [...body.matchAll(new RegExp(`(?<![\\w$.])${param}(?![\\w$])(\\??\\.([\\w$]+))?`, 'g'))];
  if (uses.some((u) => !u[2])) return null;
  return [...new Set(uses.map((u) => u[2]))].sort();
}

// The static import closure of a module under dist/, in bytes: the cost of loading it.
function closureBytes(path, seen = new Set()) {
  if (seen.has(path) || !existsSync(`dist/${path}`)) return 0;
  seen.add(path);
  const src = readFileSync(`dist/${path}`, 'utf8');
  let bytes = src.length;
  const dir = path.split('/').slice(0, -1);
  for (const m of src.matchAll(/(?:^|[;\n])\s*(?:import|export)\s*(?:[^'"]*?\sfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const parts = [...dir];
    for (const seg of m[1].split('/')) {
      if (seg === '..') parts.pop();
      else if (seg !== '.') parts.push(seg);
    }
    bytes += closureBytes(parts.join('/'), seen);
  }
  return bytes;
}

// Modules that are the whole library under another name: taking one of them is no lighter than the full load.
const WHOLE = new Set(['index.js', 'components.js', 'components/lite.js', 'element.js']);

/**
 * For each wired gallery card whose wiring names only helpers that some smaller module exports: helper → module.
 * `modules` maps a module path under dist/ to the names it exports that are the very value the whole library hands
 * the wiring (a `timeline` of another module is a different function). `fullOnly` lists cards that keep the whole
 * library on purpose (their output depends on everything being registered).
 */
export function wireHelpers(wires, ids, modules, fullOnly = []) {
  const cost = new Map();
  const cheapest = (name) => {
    let best = null;
    for (const [path, names] of Object.entries(modules)) {
      if (WHOLE.has(path) || !names.includes(name)) continue;
      if (!cost.has(path)) cost.set(path, closureBytes(path));
      if (!best || cost.get(path) < cost.get(best)) best = path;
    }
    return best;
  };
  const out = {};
  for (const id of [...ids].sort()) {
    const fn = wires[id];
    if (!fn || fullOnly.includes(id)) continue;
    const needs = wireNeeds(fn);
    if (!needs) continue;
    const map = {};
    for (const name of needs) map[name] = cheapest(name);
    if (Object.values(map).every(Boolean)) out[id] = map;
  }
  return out;
}

/** Cards that keep the whole library: `register-effect` lists every registered effect, so it needs all of them. */
export const FULL_ONLY = ['register-effect'];

// Run as a script (not when a test imports lightEntries): read the manifest, write the map.
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const manifest = JSON.parse(readFileSync('dist/manifest.json', 'utf8'));
  const map = lightEntries(manifest.components);
  const { WIRES } = await import('../showcase/catalog/index.js');
  const { GALLERY } = await import('../showcase/components-catalog.js');
  // what each public module exports, read by importing it (the package's own export map lists them)
  // the lib the full load hands a wiring: these modules merged as thumb.js merges them (the public API last, so it wins)
  // (components/widgets.js needs a document to evaluate; it exports no helper a wiring reads, so it is read for its
  // export names alone, and a wiring naming one of them stays on the whole library)
  const merged = [];
  for (const f of ['components.js', 'components/effects.js', 'components/widgets.js', 'components/fx2.js']) {
    try {
      merged.push(await import(new URL(`../dist/${f}`, import.meta.url).href));
    } catch {
      const names = [...readFileSync(`dist/${f}`, 'utf8').matchAll(/export\s*\{([^}]*)\}/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()));
      merged.push(Object.fromEntries(names.filter(Boolean).map((n) => [n, Symbol(`${f}#${n}`)])));
    }
  }
  const whole = Object.assign({}, ...merged.slice(1), merged[0]); // components.js last, as thumb.js merges it
  const modules = {};
  for (const [key, target] of Object.entries(JSON.parse(readFileSync('package.json', 'utf8')).exports)) {
    const file = typeof target === 'string' ? target : target?.import?.default || target?.import || target?.default;
    if (key.includes('*') || typeof file !== 'string' || !file.startsWith('./dist/') || !file.endsWith('.js')) continue;
    const path = file.slice('./dist/'.length);
    try {
      const mod = await import(new URL(`../dist/${path}`, import.meta.url).href);
      modules[path] = Object.keys(mod).filter((name) => name in whole && mod[name] === whole[name]);
    } catch { /* a module that needs a browser to evaluate: not offered as a helper source */ }
  }
  const wired = wireHelpers(WIRES, GALLERY.map((g) => g.id), modules, FULL_ONLY);
  const body = `// Generated by scripts/gen-light-entries.mjs from dist/manifest.json — do not edit.
/** Component name → its module under dist/, for each component not shipped as dist/widgets/<name>.js. */
export const LIGHT_ENTRIES = ${JSON.stringify(map, null, 2)};

/** Wired gallery card → the helpers its wiring reads from the library → the smallest module that exports each. */
export const WIRE_HELPERS = ${JSON.stringify(wired, null, 2)};
`;
  writeFileSync('showcase/catalog/light-entries.js', body);
  console.log(`light-entries: ${Object.keys(map).length} components, ${Object.keys(wired).length} wired cards`);
}
