# `<mo-abacus>` — Abacus

> Element name `<mo-abacus>` (default since 17.3); the legacy name `<usa-abacus>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A counting frame: on each rod one bead above the bar is worth five and four below it one each. Tap a bead and it moves with the beads it pushes, the number below follows, and Clear sweeps them all away. Each rod is a slider from 0 to 9.

- **Category:** ui · **since** 17.31
- **Import:** `import { defineAbacus } from 'motionary/components/widgets'` then `defineAbacus();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `rods`, `value`, `label`, `clear-label`, `disabled`, `haptics`
- **Events:** `usa:change`, `usa:clear`
- **Slots:** —
- **Methods:** `clear()`
- **Source:** [src/components/widgets/abacus.ts](../../src/components/widgets/abacus.ts)

## Minimal example

```html
<mo-abacus rods="5" value="2026" label="算盘" clear-label="清盘"></mo-abacus>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineAbacus } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineAbacus(); // registers <mo-abacus>

/* then use it in your HTML:
<mo-abacus rods="5" value="2026" label="算盘" clear-label="清盘"></mo-abacus>
*/
```
