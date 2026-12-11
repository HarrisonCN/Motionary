# `<mo-lava-lamp>` — Lava lamp

> Element name `<mo-lava-lamp>` (default since 17.3); the legacy name `<usa-lava-lamp>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A lava lamp that takes its time, like a real one. Switch it on and the bulb warms the wax at the bottom until it swells, breaks off and rises, cools at the top and sinks back; the blobs merge and split. Switch it off and it settles.

- **Category:** ui · **since** 17.34
- **Import:** `import { defineLavaLamp } from 'motionary/components/widgets'` then `defineLavaLamp();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `off`, `blobs`, `seed`, `speed`, `breath`, `label`, `disabled`, `haptics`
- **Events:** `usa:warm`, `usa:power`
- **Slots:** —
- **Methods:** `toggle()`
- **Source:** [src/components/widgets/lava-lamp.ts](../../src/components/widgets/lava-lamp.ts)

## Minimal example

```html
<mo-lava-lamp speed="3"></mo-lava-lamp>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLavaLamp } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLavaLamp(); // registers <mo-lava-lamp>

/* then use it in your HTML:
<mo-lava-lamp speed="3"></mo-lava-lamp>
*/
```
