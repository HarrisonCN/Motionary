# `<mo-balance-scale>` — Balance scale

> Element name `<mo-balance-scale>` (default since 17.3); the legacy name `<usa-balance-scale>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A pan balance with a tray of weights. Drag a weight onto a pan (or tap it to move it tray → left → right) and the beam tips toward the heavier side with a little overshoot. With `mystery` an unknown box sits on the left: balance it to find its weight.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineBalanceScale } from 'motionary/components/widgets'` then `defineBalanceScale();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `weights`, `unit`, `mystery`, `max-tilt`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:balance`
- **Slots:** —
- **Methods:** `place()`, `reset()`
- **Source:** [src/components/widgets/balance-scale.ts](../../src/components/widgets/balance-scale.ts)

## Minimal example

```html
<mo-balance-scale weights="1|2|2|5|10" mystery="7" unit="g" label="天平"></mo-balance-scale>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineBalanceScale } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineBalanceScale(); // registers <mo-balance-scale>

/* then use it in your HTML:
<mo-balance-scale weights="1|2|2|5|10" mystery="7" unit="g" label="天平"></mo-balance-scale>
*/
```
