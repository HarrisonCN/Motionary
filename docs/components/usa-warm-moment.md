# `<mo-warm-moment>` — Warm Moment

> Element name `<mo-warm-moment>` (default since 17.3); the legacy name `<usa-warm-moment>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Eight small cells of warm light, a lamp, a candle, a sunrise, a kettle, a window, fireflies, a bulb and a fire, each breathing; press one to put its light out.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineWarmMoment } from 'motionary/components/widgets'` then `defineWarmMoment();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `off`, `label`, `size`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/warm-moment.ts](../../src/components/widgets/warm-moment.ts)

## Minimal example

```html
<mo-warm-moment name="candle"></mo-warm-moment>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineWarmMoment } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineWarmMoment(); // registers <mo-warm-moment>

/* then use it in your HTML:
<mo-warm-moment name="candle"></mo-warm-moment>
*/
```
