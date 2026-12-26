/**
 * motionary showcase — live mini-demo for one gallery component (7.5).
 * Embedded by the Animation Store cards (`thumb.html?id=<gallery id>`), so the
 * card thumbnail is the real <usa-*> element from dist/ with the same demo
 * markup and wiring as the component gallery — not a placeholder tile.
 * `mode=card` makes it non-interactive and scales it to fit the card stage.
 */
import { findComponent } from './components-catalog.js';
import { PREREQS } from './catalog/prereqs.js';
import { GSTRINGS } from './gallery-i18n.js';
import { WIRES } from './catalog/index.js';
import { LIGHT_ENTRIES, WIRE_HELPERS } from './catalog/light-entries.js';

const LOCAL = new URL('../dist/', import.meta.url).href;
const CDN = 'https://unpkg.com/motionary@18/dist/';
const q = new URLSearchParams(location.search);
const id = q.get('id') || '';
const mode = q.get('mode') || 'card';
const attempt = Math.min(Number(q.get('try')) || 0, 2);
const forceFull = q.get('load') === 'full'; // for comparing against the whole-library load
const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
const T = (k) => (GSTRINGS[lang] || GSTRINGS.en)[k] ?? GSTRINGS.en[k] ?? k;
const stage = document.getElementById('thumb-stage');
const fit = stage.parentElement;
const W = 340; // the gallery card stage the demos are designed for
const H = 240;

document.documentElement.classList.add(mode === 'card' ? 'is-card' : 'is-detail');

/*
 * 18.7.1: a card the page has scrolled past keeps its place but stops moving. The library page tells each frame
 * whether it is on screen (`motionary:thumb-visible`); while it is not, every requestAnimationFrame callback is held
 * (the shared scheduler and any loop of its own) and CSS / Web Animations are paused, and both pick up where they
 * were once the card is back. Installed before any component loads, so every loop goes through it.
 */
const frames = (() => {
  const native = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  const live = new Map();
  const held = new Set();
  let seq = 0;
  let paused = false;
  const run = (key, entry) => {
    entry.handle = native((t) => {
      live.delete(key);
      entry.cb(t);
    });
  };
  window.requestAnimationFrame = (cb) => {
    const key = ++seq;
    const entry = { cb, handle: 0 };
    live.set(key, entry);
    if (!paused) run(key, entry);
    return key;
  };
  window.cancelAnimationFrame = (key) => {
    const entry = live.get(key);
    if (!entry) return;
    live.delete(key);
    if (entry.handle) cancel(entry.handle);
  };
  return {
    get paused() { return paused; },
    pause() {
      if (paused) return;
      paused = true;
      for (const entry of live.values()) if (entry.handle) { cancel(entry.handle); entry.handle = 0; }
      for (const a of document.getAnimations?.() || []) if (a.playState === 'running') { a.pause(); held.add(a); }
      for (const v of document.querySelectorAll('video')) if (!v.paused) { v.pause(); held.add(v); }
      document.documentElement.dataset.paused = '';
    },
    resume() {
      if (!paused) return;
      paused = false;
      for (const [key, entry] of live) if (!entry.handle) run(key, entry);
      for (const a of held) a.play?.();
      held.clear();
      delete document.documentElement.dataset.paused;
    },
  };
})();
let still = false; // reduced motion: once a card has settled it stays still
if (parent !== window) {
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== parent || e.data?.type !== 'motionary:thumb-visible') return;
    if (e.data.visible && !still) frames.resume();
    else frames.pause();
  });
}

// 10.1: motionary/runtime + its modules (the prerequisites of runtime-powered components)
async function loadRuntime(base, item) {
  const ids = Object.values(PREREQS).filter((p) => p.kind === 'runtime' && p.id !== 'core').map((p) => p.id).filter(moduleId => moduleId !== 'spatial-instruments' || item.requires?.includes(moduleId));
  const [core, ...mods] = await Promise.all([import(base + 'runtime.js'), ...ids.map((id) => import(base + 'runtime/' + id + '.js'))]);
  core.use(...mods.map((m, i) => m[ids[i].replace(/-(\w)/g, (_, c) => c.toUpperCase())]));
  return core;
}

async function loadLibrary(item) {
  const load = (base) => Promise.all(['components.js', 'components/effects.js', 'components/widgets.js', 'components/fx2.js', 'components/snap-carousel.js', 'components/gl-model.js', 'components/dotlottie.js'].map((f) => import(base + f).catch((e) => (/snap-carousel|gl-model|dotlottie/.test(f) ? {} : Promise.reject(e)))));
  let mods;
  try {
    await loadRuntime(LOCAL, item);
    mods = await load(LOCAL);
  } catch {
    await loadRuntime(CDN, item);
    mods = await load(CDN);
  }
  // the public API (components.js, mods[0]) wins: a few widget and pack helpers share a name with it — flip,
  // deviceTilt, pageTransition, rubberBand… — and a card's wiring always means the documented one
  const lib = Object.assign({}, ...mods.slice(1), mods[0]);
  lib.defineWidgets?.();
  lib.defineSnapCarousel?.();
  lib.defineGlModel?.();
  lib.defineDotLottie?.();
  lib.registerAllPlugins?.();
  lib.defineComponents?.();
  lib.registerAllEffects?.();
  lib.defineEffectElements?.();
  return lib;
}

/** Scale the demo so its natural (gallery-sized) box fits the frame, centred, never overflowing. */
function scaleToFit() {
  const w = innerWidth || W;
  const hgt = innerHeight || H;
  // Design width follows the frame's aspect ratio so wide frames don't letterbox
  const tw = Math.max(W, Math.round(H * (w / hgt)));
  fit.style.setProperty('--tw', `${tw}px`);
  fit.style.setProperty('--th', `${Math.round(tw * (hgt / w))}px`);
  const natW = fit.offsetWidth || tw;
  const natH = Math.max(fit.offsetHeight, 1);
  const s = Math.min(w / natW, hgt / natH) * 0.94; // a little air around the demo
  fit.style.setProperty('--ts', String(Math.round(s * 1000) / 1000));
}

/** The component names a demo uses (`<mo-x>` and `<usa-x>` both give `x`). */
const demoTags = (html) => [...new Set([...String(html).matchAll(/<((?:mo|usa)-[a-z0-9-]+)/g)].map((m) => m[1].replace(/^(?:mo|usa)-/, '')))];

/** Custom elements in the stage that are still waiting for a definition. */
const undefinedTags = () => [...stage.querySelectorAll('*')].filter((el) => /^(?:mo|usa)-/.test(el.localName) && !customElements.get(el.localName));

/*
 * 18.7.1: most demos need nothing but their own components, and each one ships as its own entry
 * (`dist/widgets/<name>.js`, a few tens of kB with its shared chunks). The whole library is several megabytes of
 * modules, parsed again in every live card, which is what made a page full of cards slow. So a demo with no wiring
 * and no runtime prerequisites loads only its own entries; anything else, or any entry that is missing, takes the
 * whole library as before.
 */
/** Load the entries for these component names and run what they export to define them. */
async function defineEntries(names, item) {
  // most components ship as dist/widgets/<name>.js; the rest live in a category module (LIGHT_ENTRIES)
  const paths = [...new Set(names.filter((n) => n !== 'fx').map((name) => LIGHT_ENTRIES[name] || `widgets/${name}.js`))];
  const mods = await Promise.all(paths.map((path) => import(LOCAL + path)));
  // <mo-fx> is one element plus the effects it plays: the element, the built-in effects, and an entry per
  // other effect the demo names (`dist/effects/<name>.js`); an effect with no entry of its own fails the import
  if (names.includes('fx')) {
    const fx = await import(`${LOCAL}components/fx.js`);
    fx.registerBuiltinEffects();
    const effects = [...new Set([...String(item.demo).matchAll(/\beffect="([^"]+)"/g)].flatMap((m) => m[1].trim().split(/\s+/)))];
    for (const name of effects) if (!fx.hasEffect(name)) (await import(`${LOCAL}effects/${name}.js`)).register();
    mods.push({ defineFx: fx.defineFx });
  }
  const lib = Object.assign({}, ...mods);
  for (const [key, fn] of Object.entries(lib)) if (/^define[A-Z]/.test(key) && typeof fn === 'function') fn();
  return lib;
}

/**
 * The runtime modules a card lists in `requires` and nothing else: `motionary/runtime` plus each `runtime/<id>` it
 * names, handed to `use()` as the whole-library load does with all of them. A third-party prerequisite (a `peer`,
 * such as Rive or Draco) is fetched by its component when needed, here as in the whole-library load.
 */
async function loadOwnRuntime(item) {
  const ids = item.requires.filter((rid) => rid !== 'core' && PREREQS[rid]?.kind === 'runtime');
  const [core, ...mods] = await Promise.all([import(LOCAL + 'runtime.js'), ...ids.map((rid) => import(`${LOCAL}runtime/${rid}.js`))]);
  const plugins = mods.map((m, i) => m[ids[i].replace(/-(\w)/g, (_, c) => c.toUpperCase())]);
  if (plugins.some((plugin) => !plugin)) throw new Error('a runtime module has no plugin export');
  if (plugins.length) core.use(...plugins);
}

async function loadOwn(item) {
  // a card that needs runtime modules gets the ones it lists (the whole-library load registers every one of them)
  if (item.requires?.length) await loadOwnRuntime(item);
  // A card with wiring takes the light path too when the wiring's helpers are known (WIRE_HELPERS: each name
  // it reads from the library, and the smallest module that exports that very value); any other wiring loads it all
  const wired = Boolean(WIRES[item.id]);
  const helpers = wired ? WIRE_HELPERS[item.id] : {};
  if (!helpers) return null;
  const names = demoTags(item.demo);
  if (!names.length && !wired) return null;
  const lib = names.length ? await defineEntries(names, item) : {};
  const byModule = new Map();
  for (const [name, path] of Object.entries(helpers)) byModule.set(path, [...(byModule.get(path) || []), name]);
  for (const [path, keys] of byModule) {
    const mod = await import(LOCAL + path);
    if (path === 'components/fx.js') mod.registerBuiltinEffects(); // playEffect plays the built-in effects
    for (const key of keys) {
      if (!(key in mod)) throw new Error(`${path} has no ${key}`);
      lib[key] = mod[key];
    }
  }
  return lib;
}

/** A light card whose wiring failed or built a component it did not load: show it with the whole library instead. */
function reloadFull() {
  const next = new URL(location.href);
  next.searchParams.set('load', 'full');
  location.replace(next.href);
}

async function boot() {
  const item = findComponent(id);
  if (!item) {
    stage.innerHTML = '<p class="thumb-err">Unknown component</p>';
    return;
  }
  document.title = `${item.title.en} — Motionary live preview`;
  let lib = null;
  try {
    lib = forceFull ? null : await loadOwn(item);
  } catch {
    lib = null; // an entry that is not there (or did not load): the whole library below
  }
  if (lib) {
    stage.innerHTML = item.demo;
    await new Promise((r) => requestAnimationFrame(() => r()));
    // a component that builds other components inside it (a grid of tiles) needs their entries too: load those
    // once more, and take the whole library only if something is still undefined after that
    const inner = [...new Set(undefinedTags().map((el) => el.localName.replace(/^(?:mo|usa)-/, '')))];
    if (inner.length) {
      try {
        Object.assign(lib, await defineEntries(inner, item));
        await new Promise((r) => requestAnimationFrame(() => r()));
      } catch { /* no entry for one of them */ }
    }
    if (undefinedTags().length) lib = null;
  }
  document.documentElement.dataset.load = lib ? 'own' : 'full';
  if (!lib) try {
    lib = await loadLibrary(item);
  } catch (err) {
    // 18.7.1: a wall of live cards asks for many modules at once, and a busy network can drop one of them. A fresh
    // document fetches them all again, so try twice more (a little later each time) before saying it cannot load.
    if (attempt < 2) {
      const next = new URL(location.href);
      next.searchParams.set('try', String(attempt + 1));
      setTimeout(() => location.replace(next.href), 400 + attempt * 900 + Math.random() * 500);
      return;
    }
    stage.innerHTML = '<p class="thumb-err">Preview unavailable offline</p>';
    console.warn(err);
    return;
  }
  if (!stage.firstChild || stage.querySelector('.thumb-err')) stage.innerHTML = item.demo;
  stage.dataset.id = item.id;
  if (mode === 'card') stage.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach((el) => el.setAttribute('tabindex', '-1'));
  const light = document.documentElement.dataset.load === 'own';
  try {
    WIRES[item.id]?.(stage, lib, T);
  } catch (err) {
    if (light) return reloadFull();
    console.warn(err);
  }
  if (light && WIRES[item.id]) {
    await new Promise((r) => requestAnimationFrame(() => r()));
    const built = [...new Set(undefinedTags().map((el) => el.localName.replace(/^(?:mo|usa)-/, '')))];
    if (built.length) {
      try {
        await defineEntries(built, item);
        await new Promise((r) => requestAnimationFrame(() => r()));
      } catch { /* no entry for one of them */ }
      if (undefinedTags().length) return reloadFull();
    }
  }
  scaleToFit();
  new ResizeObserver(scaleToFit).observe(stage);
  addEventListener('resize', scaleToFit);
  document.documentElement.classList.add('is-ready');
  // reduced motion: a card shows its first moments, then holds still
  if (mode === 'card' && matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => { still = true; frames.pause(); }, 1500);
  parent !== window && parent.postMessage({ type: 'motionary:thumb-ready', id }, location.origin);
}

boot();
