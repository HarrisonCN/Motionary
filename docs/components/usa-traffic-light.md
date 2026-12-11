# `<mo-traffic-light>` — Traffic light

> Element name `<mo-traffic-light>` (default since 17.3); the legacy name `<usa-traffic-light>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A crossing: the cars' light beside a walk signal and its push button. Push to cross lights Wait; the light goes yellow, then red, and the walking figure shows with a countdown. With `auto` it keeps cycling and a push only cuts the green short.

- **Category:** ui · **since** 17.32
- **Import:** `import { defineTrafficLight } from 'motionary/components/widgets'` then `defineTrafficLight();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `times`, `wait`, `auto`, `label`, `push-label`, `disabled`, `haptics`
- **Events:** `usa:count`, `usa:change`, `usa:request`
- **Slots:** —
- **Methods:** `request()`
- **Source:** [src/components/widgets/traffic-light.ts](../../src/components/widgets/traffic-light.ts)

## Minimal example

```html
<mo-traffic-light times="8 2 6"></mo-traffic-light>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineTrafficLight } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineTrafficLight(); // registers <mo-traffic-light>

/* then use it in your HTML:
<mo-traffic-light times="8 2 6"></mo-traffic-light>
*/
```
