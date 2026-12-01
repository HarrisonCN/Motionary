# `<mo-snow-globe>` — Snow globe

> Element name `<mo-snow-globe>` (default since 17.3); the legacy name `<usa-snow-globe>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A glass dome with a little scene inside. Shake it (click, or drag it side to side) and the snow whirls up, then drifts down slowly and settles on the ground. Put your own scene inside as children.

- **Category:** ui · **since** 17.25
- **Import:** `import { defineSnowGlobe } from 'motionary/components/widgets'` then `defineSnowGlobe();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `flakes`, `seed`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:settle`, `usa:shake`
- **Slots:** —
- **Methods:** `shake()`
- **Source:** [src/components/widgets/snow-globe.ts](../../src/components/widgets/snow-globe.ts)

## Minimal example

```html
<mo-snow-globe flakes="60" label="摇一摇">🏠</mo-snow-globe>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSnowGlobe } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSnowGlobe(); // registers <mo-snow-globe>

/* then use it in your HTML:
<mo-snow-globe flakes="60" label="摇一摇">🏠</mo-snow-globe>
*/
```
