# `<mo-fluid-orb>` — Fluid orb

> Element name `<mo-fluid-orb>` (default since 17.3); the legacy name `<usa-fluid-orb>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A liquid orb for a voice or AI assistant: calm when idle, rising with the voice while listening, swirling while thinking, pulsing while speaking. Feed it a live level and it follows like a meter. It is a real button, and the state is also written as text.

- **Category:** ui · **since** 17.27
- **Import:** `import { defineFluidOrb } from 'motionary/components/widgets'` then `defineFluidOrb();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `state`, `level`, `toggle`, `pressed`, `label`, `size`, `states`
- **Events:** `usa:press`, `usa:runtime-missing`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/fluid-orb.ts](../../src/components/widgets/fluid-orb.ts)

## Prerequisites — Requires: motionary/runtime/spatial-instruments

1. **Install:** `npm i motionary`
2. **Import order & registration:** Register the core first, then the module: use(spatialInstruments) also registers the core. CDN: load runtime.iife.js, then runtime/spatial-instruments.iife.js (it registers itself).

```js
import { use } from 'motionary/runtime';
import { spatialInstruments } from 'motionary/runtime/spatial-instruments';
import { defineFluidOrb } from 'motionary/components/widgets';

use(spatialInstruments);
defineFluidOrb(); // registers <usa-fluid-orb> — after the prerequisites
```

3. **CDN:**

```html
<script src="https://cdn.jsdelivr.net/npm/motionary@17/dist/runtime.iife.js"></script>
<script src="https://cdn.jsdelivr.net/npm/motionary@17/dist/runtime/spatial-instruments.iife.js"></script>
<!-- then the component bundles -->
<script src="https://unpkg.com/motionary@17/dist/components.umd.js"></script>
<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>
```

## Minimal example

```html
<mo-fluid-orb state="idle" toggle states="待命,正在聆听,正在思考,正在回答,出了点问题" label="语音助手"></mo-fluid-orb>
```

## ES module

```js
import { use } from 'motionary/runtime';
import { spatialInstruments } from 'motionary/runtime/spatial-instruments';

use(spatialInstruments);
import { defineMoAliases } from 'motionary/components/mo';
import { defineFluidOrb } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFluidOrb(); // registers <mo-fluid-orb>

/* then use it in your HTML:
<mo-fluid-orb state="idle" toggle states="待命,正在聆听,正在思考,正在回答,出了点问题" label="语音助手"></mo-fluid-orb>
*/
```
