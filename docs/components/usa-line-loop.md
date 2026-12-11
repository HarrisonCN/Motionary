# `<mo-line-loop>` — Line Loop

> Element name `<mo-line-loop>` (default since 17.3); the legacy name `<usa-line-loop>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

One of 42 small looping line icons on a frosted tile with its word underneath: Brewing, Orbiting, In flight, Splicing DNA, Waxing moon… Thin strokes and one coral dot; every tile on the page shares one clock, so a wall of them moves together.

- **Category:** ui · **since** 18.0
- **Import:** `import { defineLineLoop } from 'motionary/components/widgets'` then `defineLineLoop();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `name`, `label`, `size`, `speed`, `bare`, `paused`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/line-loop.ts](../../src/components/widgets/line-loop.ts)

## Minimal example

```html
<mo-line-loop name="brewing"></mo-line-loop>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineLineLoop } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineLineLoop(); // registers <mo-line-loop>

/* then use it in your HTML:
<mo-line-loop name="brewing"></mo-line-loop>
*/
```
