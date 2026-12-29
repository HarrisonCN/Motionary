# `<mo-sketch-chart>` — Sketch chart

> Element name `<mo-sketch-chart>` (default since 17.3); the legacy name `<usa-sketch-chart>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

8.5: a hand-drawn chart — wobbly pencil axes with hatched bars or a sketchy line, sketched in stroke by stroke when it scrolls into view.

- **Category:** ui · **since** 8.5 · **changed in** 11.8, 18.11
- **Import:** `import { defineSketchChart } from 'motionary/components/widgets'` then `defineSketchChart();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `values`, `labels`, `type`, `color`, `label`
- **Events:** `usa:drawn`
- **Slots:** —
- **Methods:** `setValues()`, `redraw()`
- **Source:** [src/components/widgets/sketch-chart.ts](../../src/components/widgets/sketch-chart.ts)

## Minimal example

```html
<usa-sketch-chart values="3,7,5,9" labels="Q1,Q2,Q3,Q4" label="Revenue"></usa-sketch-chart>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSketchChart } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSketchChart(); // registers <mo-sketch-chart>

/* then use it in your HTML:
<mo-sketch-chart values="3,7,5,9" labels="Q1,Q2,Q3,Q4" label="Revenue"></mo-sketch-chart>
*/
```
