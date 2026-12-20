# `<mo-frost-card>` — Frost Card

> Element name `<mo-frost-card>` (default since 17.3); the legacy name `<usa-frost-card>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

A weather card with frost on its glass: ice ferns grow in from the edges when it appears, and a pointer resting on the pane warms a clear spot that slowly frosts over again. Drag along the road-surface chart, or use the arrow keys, to read any hour and whether it is icy.

- **Category:** ui · **since** 18.7
- **Import:** `import { defineFrostCard } from 'motionary/components/widgets'` then `defineFrostCard();`
- **CDN:** `<script src="https://unpkg.com/motionary@18/dist/widgets.umd.js"></script>`
- **Attributes:** `temp`, `feels`, `label`, `place`, `series`, `start`, `at`, `scene`
- **Events:** `usa:scrub`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/frost-card.ts](../../src/components/widgets/frost-card.ts)

## Minimal example

```html
<mo-frost-card temp="-4" feels="-9" series="-6,-6,-5,-4,-3,-1,0,1,2"></mo-frost-card>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineFrostCard } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineFrostCard(); // registers <mo-frost-card>

/* then use it in your HTML:
<mo-frost-card temp="-4" feels="-9" series="-6,-6,-5,-4,-3,-1,0,1,2"></mo-frost-card>
*/
```
