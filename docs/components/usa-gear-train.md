# `<mo-gear-train>` — Gear train

> Element name `<mo-gear-train>` (default since 17.3); the legacy name `<usa-gear-train>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A row of meshing gears. Turn the driver by its crank and every gear turns at the speed its teeth give, neighbours the other way; a flick keeps it spinning until friction stops it. The readout shows each gear's ratio.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineGearTrain } from 'motionary/components/widgets'` then `defineGearTrain();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `teeth`, `rpm`, `label`, `disabled`, `haptics`
- **Events:** —
- **Slots:** —
- **Methods:** `turn()`
- **Source:** [src/components/widgets/gear-train.ts](../../src/components/widgets/gear-train.ts)

## Minimal example

```html
<mo-gear-train teeth="24 12 36 18" label="齿轮组"></mo-gear-train>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGearTrain } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGearTrain(); // registers <mo-gear-train>

/* then use it in your HTML:
<mo-gear-train teeth="24 12 36 18" label="齿轮组"></mo-gear-train>
*/
```
