# motionary/runtime/breath — One shared breath (17.33, Life & breath)

> Generated from `showcase/catalog/prereqs.js` by `scripts/gen-runtime-docs.mjs` — edit the data, not this page.

One slow breath for the whole page (5.5 s: a soft 40 % inhale, a 60 % exhale with a long tail) that every idle loop can follow: CSS loops line up once through a negative animation-delay, script loops read the phase from the shared ticker. One element breathes at a time; after 45 s without input the breath gets shallower, after 3 minutes it sleeps until the next input, a hidden tab sleeps at once, and reduced motion keeps everything still. Opt-in in 17.33; 18.0 turns it on for the built-in loops.

**Runtime tier:** basic — see [runtime tiers](../runtime-tiers.md).

Part of Motionary's own zero-dependency runtime. Historical size reference: **2.5 KB gzip** (informational; no cap).

## Prerequisites

1. **Install:** `npm i motionary`
2. **Import path:** `motionary/runtime/breath`
3. **CDN:**

```html
<script src="https://cdn.jsdelivr.net/npm/motionary@18/dist/runtime.iife.js"></script>
<script src="https://cdn.jsdelivr.net/npm/motionary@18/dist/runtime/breath.iife.js"></script>
```

   ESM from a CDN: `https://cdn.jsdelivr.net/npm/motionary@18/dist/runtime/breath.js`

4. **Import order & registration:** Register the core first, then the module: use(breath) also registers the core. CDN: load runtime.iife.js, then runtime/breath.iife.js (it registers itself).

```js
import { use } from 'motionary/runtime';
import { breath } from 'motionary/runtime/breath';
use(breath);
```

## Example

```js
import { use } from 'motionary/runtime';
import { breath, getBreath } from 'motionary/runtime/breath';
use(breath);
const b = getBreath();
b.align(document.querySelector('.live-dot')); // CSS: animation: pulse var(--mo-breath-period) var(--mo-breath-delay) infinite;
b.subscribe(({ value, depth }) => (orb.style.scale = String(1 + 0.012 * (value - 0.5) * depth)));
```

## Exports

`breath` · `createBreath` · `getBreath` · `breathCurve` · `breathPhase` · `restLevel` · `alignDelay` · `organicJitter` · `breathScale` · `BREATH_DEFAULTS`

## Compatibility

| Feature | Supported | Notes |
|---|---|---|
| one page-wide breath shared by every copy of the runtime | ✅ yes | getBreath(); createBreath() for a separate one |
| CSS loops in phase without per-frame writes | ✅ yes | align(el) sets --mo-breath-period and a negative --mo-breath-delay once |
| script loops: phase, value and depth every frame | ✅ yes | subscribe(); the ticker sleeps when nobody listens |
| one element breathes at a time | ✅ yes | focus(el) / breathes(el) |
| rest after 45 s, sleep after 3 min, wake on input, sleep when hidden | ✅ yes | configure({ rest: false }) keeps it awake |
| state on <html data-mo-breath> | ✅ yes | wake · rest · sleep · still |
| prefers-reduced-motion | ✅ yes | state still, depth 0 |
| SSR / workers | ◐ partial | the maths (breathCurve, breathPhase, restLevel, alignDelay, organicJitter, breathScale) is pure |

## Components that need it

_None yet._
