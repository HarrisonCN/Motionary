# `<mo-button-gauge>` — Button gauge

> Element name `<mo-button-gauge>` (default since 17.3); the legacy name `<usa-button-gauge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A button gauge card: holes for the usual sizes in lignes, drawn true to size. Pick the one your button fits (a radio group) and it gives the diameter in millimetres and the buttonhole to sew.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineButtonGauge } from 'motionary/components/widgets'` then `defineButtonGauge();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `thickness`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/button-gauge.ts](../../src/components/widgets/button-gauge.ts)

## Minimal example

```html
<mo-button-gauge value="24"></mo-button-gauge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineButtonGauge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineButtonGauge(); // registers <mo-button-gauge>

/* then use it in your HTML:
<mo-button-gauge value="24"></mo-button-gauge>
*/
```
