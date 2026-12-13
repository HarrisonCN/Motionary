# `<mo-rain-gauge>` — Rain gauge

> Element name `<mo-rain-gauge>` (default since 17.3); the legacy name `<usa-rain-gauge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A graduated tube that collects the day's rain. Hold Shower and it rains in, faster the longer you hold; the water rises on a spring and stands still. At the top it runs over and says so; Empty pours it out. A meter with the forecaster's words.

- **Category:** ui · **since** 18.6
- **Import:** `import { defineRainGauge } from 'motionary/components/widgets'` then `defineRainGauge();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `shower`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:full`, `usa:empty`
- **Slots:** —
- **Methods:** `rain()`, `empty()`
- **Source:** [src/components/widgets/rain-gauge.ts](../../src/components/widgets/rain-gauge.ts)

## Minimal example

```html
<mo-rain-gauge value="4" max="50"></mo-rain-gauge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineRainGauge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineRainGauge(); // registers <mo-rain-gauge>

/* then use it in your HTML:
<mo-rain-gauge value="4" max="50"></mo-rain-gauge>
*/
```
