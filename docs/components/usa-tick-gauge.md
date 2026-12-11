# `<mo-tick-gauge>` — Tick Gauge

> Element name `<mo-tick-gauge>` (default since 17.3); the legacy name `<usa-tick-gauge>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A stats gauge: 48 ticks light one by one while the number counts up, then a week of capsule bars rises below. Soft clicks with `sound`.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineTickGauge } from 'motionary/components/widgets'` then `defineTickGauge();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `max`, `label`, `unit`, `bars`, `days`, `sound`, `duration`
- **Events:** `usa:settle`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/tick-gauge.ts](../../src/components/widgets/tick-gauge.ts)

## Minimal example

```html
<mo-tick-gauge value="432" max="600" sound></mo-tick-gauge>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTickGauge } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTickGauge(); // registers <mo-tick-gauge>

/* then use it in your HTML:
<mo-tick-gauge value="432" max="600" sound></mo-tick-gauge>
*/
```
