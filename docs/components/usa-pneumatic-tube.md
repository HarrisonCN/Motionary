# `<mo-pneumatic-tube>` — Pneumatic tube

> Element name `<mo-pneumatic-tube>` (default since 17.3); the legacy name `<usa-pneumatic-tube>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pneumatic tube between counters: pick a station, press Send and the capsule runs along the tube on a spring; it arrives after a time set by the distance, the lamp there lights and breathes in light, and the capsule stands still.

- **Category:** ui · **since** 18.8
- **Import:** `import { definePneumaticTube } from 'motionary/components/widgets'` then `definePneumaticTube();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `stations`, `at`, `label`, `disabled`, `haptics`
- **Events:** `usa:send`, `usa:arrive`
- **Slots:** —
- **Methods:** `send()`
- **Source:** [src/components/widgets/pneumatic-tube.ts](../../src/components/widgets/pneumatic-tube.ts)

## Minimal example

```html
<mo-pneumatic-tube stations="柜台, 分拣, 办公室, 金库"></mo-pneumatic-tube>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { definePneumaticTube } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
definePneumaticTube(); // registers <mo-pneumatic-tube>

/* then use it in your HTML:
<mo-pneumatic-tube stations="柜台, 分拣, 办公室, 金库"></mo-pneumatic-tube>
*/
```
