# `<mo-download-glow>` — Download Glow

> Element name `<mo-download-glow>` (default since 17.3); the legacy name `<usa-download-glow>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A dark glass download card: a counter from 0% and a comet running along the track while the rim catches its light; at 100% the button turns to Open.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineDownloadGlow } from 'motionary/components/widgets'` then `defineDownloadGlow();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `file`, `size`, `duration`, `autoplay`, `label`, `done-label`, `haptics`
- **Events:** `usa:progress`, `usa:done`, `usa:open`
- **Slots:** —
- **Methods:** `start()`, `reset()`
- **Source:** [src/components/widgets/download-glow.ts](../../src/components/widgets/download-glow.ts)

## Minimal example

```html
<mo-download-glow file="Glass Hours.mp4" size="248 MB"></mo-download-glow>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineDownloadGlow } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineDownloadGlow(); // registers <mo-download-glow>

/* then use it in your HTML:
<mo-download-glow file="Glass Hours.mp4" size="248 MB"></mo-download-glow>
*/
```
