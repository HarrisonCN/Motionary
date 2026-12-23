# `<mo-enlarging-easel>` — Enlarging easel

> Element name `<mo-enlarging-easel>` (default since 17.3); the legacy name `<usa-enlarging-easel>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

An enlarging easel: two blades set the width and height of the picture on the paper, each a slider, and the corner drags both. The picture stays centred and it gives the border each side; a blade never leaves less than the smallest border.

- **Category:** ui · **since** 18.9
- **Import:** `import { defineEnlargingEasel } from 'motionary/components/widgets'` then `defineEnlargingEasel();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `paper`, `width`, `height`, `min-border`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/enlarging-easel.ts](../../src/components/widgets/enlarging-easel.ts)

## Minimal example

```html
<mo-enlarging-easel paper="8x10"></mo-enlarging-easel>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineEnlargingEasel } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineEnlargingEasel(); // registers <mo-enlarging-easel>

/* then use it in your HTML:
<mo-enlarging-easel paper="8x10"></mo-enlarging-easel>
*/
```
