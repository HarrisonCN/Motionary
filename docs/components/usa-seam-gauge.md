# `<mo-seam-gauge>` — Seam gauge

> Element name `<mo-seam-gauge>` (default since 17.3); the legacy name `<usa-seam-gauge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A seam gauge with a sliding marker: slide it to the seam allowance you want and it snaps to the usual ones (6, 10, 15, 25 mm), says what each is for and gives the size in inches to the nearest eighth.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineSeamGauge } from 'motionary/components/widgets'` then `defineSeamGauge();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/seam-gauge.ts](../../src/components/widgets/seam-gauge.ts)

## Minimal example

```html
<mo-seam-gauge value="15"></mo-seam-gauge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSeamGauge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSeamGauge(); // registers <mo-seam-gauge>

/* then use it in your HTML:
<mo-seam-gauge value="15"></mo-seam-gauge>
*/
```
