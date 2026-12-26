# `<mo-size-chart>` — Size chart

> Element name `<mo-size-chart>` (default since 17.3); the legacy name `<usa-size-chart>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pattern size chart: enter bust, waist and hip and it picks the size to cut, the largest any measurement needs, and says which one decided it. Bring your own chart.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineSizeChart } from 'motionary/components/widgets'` then `defineSizeChart();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `bust`, `waist`, `hip`, `sizes`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** `measure()`
- **Source:** [src/components/widgets/size-chart.ts](../../src/components/widgets/size-chart.ts)

## Minimal example

```html
<mo-size-chart bust="90" waist="72" hip="99"></mo-size-chart>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineSizeChart } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineSizeChart(); // registers <mo-size-chart>

/* then use it in your HTML:
<mo-size-chart bust="90" waist="72" hip="99"></mo-size-chart>
*/
```
