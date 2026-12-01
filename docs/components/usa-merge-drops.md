# `<mo-merge-drops>` — Merge drops

> Element name `<mo-merge-drops>` (default since 17.3); the legacy name `<usa-merge-drops>` is a deprecated alias that keeps working. With a single-component or category import call `defineMoAliases()` from `motionary/components/mo` first unless the component registers its `mo-*` name itself (17.3+ widgets).

> Generated from the source and the gallery catalog by `scripts/gen-component-docs.mjs` (same data as [components.json](https://harrisoncn.github.io/Motionary/components.json) and [llms-full.txt](https://harrisoncn.github.io/Motionary/llms-full.txt)).

Two drops of liquid: drag the small one close and a bridge of liquid reaches out between them; let go near enough and they merge into one larger drop. Also a toggle button.

- **Category:** ui · **since** 17.23
- **Import:** `import { defineMergeDrops } from 'motionary/components/widgets'` then `defineMergeDrops();`
- **CDN:** `<script src="https://unpkg.com/motionary@17/dist/widgets.umd.js"></script>`
- **Attributes:** `merged`, `label`, `disabled`, `feel`, `haptics`
- **Events:** `usa:change`
- **Slots:** —
- **Methods:** —
- **Source:** [src/components/widgets/merge-drops.ts](../../src/components/widgets/merge-drops.ts)

## Minimal example

```html
<mo-merge-drops label="Merge"></mo-merge-drops>
```

## ES module

```js
import { defineMoAliases } from 'motionary/components/mo';
import { defineMergeDrops } from 'motionary/components/widgets';

defineMoAliases(); // <mo-*> names (the usa-* names keep working)
defineMergeDrops(); // registers <mo-merge-drops>

/* then use it in your HTML:
<mo-merge-drops label="Merge"></mo-merge-drops>
*/
```
