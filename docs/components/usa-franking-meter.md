# `<mo-franking-meter>` — Franking meter

> Element name `<mo-franking-meter>` (default since 17.3); the legacy name `<usa-franking-meter>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A franking meter: four number wheels set the postage (up and down turn a wheel, left and right move between them), Print runs a strip with the amount out of the slot. Its display breathes in light with the page.

- **Category:** ui · **since** 18.8
- **Import:** `import { defineFrankingMeter } from 'motionary/components/widgets'` then `defineFrankingMeter();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `currency`, `label`, `disabled`, `haptics`
- **Events:** `usa:print`, `usa:change`
- **Slots:** —
- **Methods:** `print()`
- **Source:** [src/components/widgets/franking-meter.ts](../../src/components/widgets/franking-meter.ts)

## Minimal example

```html
<mo-franking-meter value="2.75" currency="¥"></mo-franking-meter>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFrankingMeter } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFrankingMeter(); // registers <mo-franking-meter>

/* then use it in your HTML:
<mo-franking-meter value="2.75" currency="¥"></mo-franking-meter>
*/
```
