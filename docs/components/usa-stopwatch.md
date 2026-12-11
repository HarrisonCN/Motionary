# `<mo-stopwatch>` — Stopwatch

> Element name `<mo-stopwatch>` (default since 17.3); the legacy name `<usa-stopwatch>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A stopwatch with laps: Start and Stop, Lap while running and Reset while stopped, a sweep hand that goes round once a minute, and a lap list with the fastest and slowest marked. It keeps time on the clock, so it stays right off screen.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineStopwatch } from 'motionary/components/widgets'` then `defineStopwatch();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `label`, `start-label`, `stop-label`, `lap-label`, `reset-label`, `disabled`, `haptics`
- **Events:** `usa:start`, `usa:stop`, `usa:lap`, `usa:reset`
- **Slots:** —
- **Methods:** `start()`, `stop()`, `lap()`, `reset()`
- **Source:** [src/components/widgets/stopwatch.ts](../../src/components/widgets/stopwatch.ts)

## Minimal example

```html
<mo-stopwatch label="秒表"></mo-stopwatch>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineStopwatch } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineStopwatch(); // registers <mo-stopwatch>

/* then use it in your HTML:
<mo-stopwatch label="秒表"></mo-stopwatch>
*/
```
