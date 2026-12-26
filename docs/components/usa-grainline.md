# `<mo-grainline>` — Grainline

> Element name `<mo-grainline>` (default since 17.3); the legacy name `<usa-grainline>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Laying a pattern piece on the grain: turn it on the cloth from 0° to 90°; it snaps to the straight grain, the true bias and the cross grain, and gives about how much a woven cloth stretches cut that way.

- **Category:** ui · **since** 18.10
- **Import:** `import { defineGrainline } from 'motionary/components/widgets'` then `defineGrainline();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `value`, `label`, `disabled`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/grainline.ts](../../src/components/widgets/grainline.ts)

## Minimal example

```html
<mo-grainline value="45"></mo-grainline>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineGrainline } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineGrainline(); // registers <mo-grainline>

/* then use it in your HTML:
<mo-grainline value="45"></mo-grainline>
*/
```
