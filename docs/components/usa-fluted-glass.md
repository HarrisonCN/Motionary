# `<mo-fluted-glass>` — Fluted Glass

> Element name `<mo-fluted-glass>` (default since 17.3); the legacy name `<usa-fluted-glass>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A picture seen through reeded glass: each vertical flute is a small lens that bends its strip of the picture and catches a highlight on one edge. The lenses lean after the pointer on a damped follow and settle back. Give it any image, or use the built-in dusk scene.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineFlutedGlass } from 'motionary/components/widgets'` then `defineFlutedGlass();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `src`, `alt`, `flutes`, `bend`, `caption`
- **Events:** —
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/fluted-glass.ts](../../src/components/widgets/fluted-glass.ts)

## Minimal example

```html
<mo-fluted-glass flutes="22" caption="Through the reeded pane"></mo-fluted-glass>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFlutedGlass } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFlutedGlass(); // registers <mo-fluted-glass>

/* then use it in your HTML:
<mo-fluted-glass flutes="22" caption="Through the reeded pane"></mo-fluted-glass>
*/
```
